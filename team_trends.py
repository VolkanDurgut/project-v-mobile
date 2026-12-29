"""Manual team shortlist. No Instagram requests or publication."""
import math
from pathlib import Path
import re
import sqlite3

LINK = re.compile(r'https://(?:www\.|m\.)?instagram\.com/(reel|p|tv)/([A-Za-z0-9_-]{1,64})/?(?:[?#].*)?', re.I)


def canonical(raw):
    match = LINK.fullmatch(raw.strip())
    if not match:
        raise ValueError('https://www.instagram.com/reel/… veya /p/… bağlantısı gir.')
    return f'https://www.instagram.com/{match[1].lower()}/{match[2]}/'


def count(value):
    value = str(value).strip()
    if not re.fullmatch(r'(?:[0-9]+|[0-9]{1,3}(?:\.[0-9]{3})+)',value):
        raise ValueError('Tam sayı gir. Örneğin 125000 veya 125.000.')
    digits = value.replace('.','')
    if len(digits)>12:
        raise ValueError('En fazla 12 basamak gir.')
    return int(digits)


def score(views, likes):
    if views<=0 or not 0<=likes<=views:
        raise ValueError('İzlenme sıfırdan büyük, beğeni en fazla izlenme kadar olmalı.')
    return round(min(60,10*math.log10(views))+min(40,400*likes/views),1)


def connect(path):
    db = sqlite3.connect(path)
    db.execute("""CREATE TABLE IF NOT EXISTS candidates(
        code TEXT PRIMARY KEY,url TEXT NOT NULL,title TEXT NOT NULL,
        views INTEGER NOT NULL,likes INTEGER NOT NULL,chosen INTEGER DEFAULT 0,
        updated TEXT DEFAULT CURRENT_TIMESTAMP)""")
    return db


def save(db, link, title, views, likes):
    url = canonical(link)
    code = url.split('/')[-2]
    title = title.strip()
    if not 1<=len(title)<=80:
        raise ValueError('Ad 1–80 karakter olmalı.')
    views,likes = count(views),count(likes)
    score(views,likes)
    with db:
        db.execute("""INSERT INTO candidates(code,url,title,views,likes) VALUES(?,?,?,?,?)
            ON CONFLICT(code) DO UPDATE SET title=excluded.title,url=excluded.url,
            views=excluded.views,likes=excluded.likes,updated=CURRENT_TIMESTAMP""",
            (code,url,title,views,likes))
    return code


def ranked(db,chosen=False):
    rows = db.execute('SELECT code,url,title,views,likes,chosen,updated FROM candidates WHERE chosen>=?',(int(chosen),))
    return sorted(rows,key=lambda r:(-score(r[3],r[4]),-r[3],r[0]))


def show(root,path=None):
    import tkinter as tk
    from tkinter import ttk,messagebox
    if path is None:
        folder=Path.home()/'.project-v'
        folder.mkdir(exist_ok=True)
        path=folder/'trends.sqlite'
    db=connect(path)
    win=tk.Toplevel(root)
    win.title('Project V · Trend adayları')
    win.transient(root)
    win.grab_set()
    win.configure(bg='#171326')
    win.bind('<Destroy>',lambda e:db.close() if e.widget==win else None)
    def label(text):
        tk.Label(win,text=text,bg='#171326',fg='#e1d3ff',wraplength=650,justify='left').pack(pady=5)
    label('V   /   TREND ADAYLARI     ·     Yerel ekip listesi')
    label('Sayıları elle gir. Aynı gönderiyi kaydetmek mevcut ölçümü günceller. Kaynak video indirilmez.')
    form=tk.Frame(win,bg='#171326')
    form.pack(fill='x',padx=16)
    fields=[]
    for i,name in enumerate(('Instagram bağlantısı','Fikir adı','İzlenme','Beğeni')):
        tk.Label(form,text=name,bg='#171326',fg='white').grid(row=i,column=0,sticky='w',pady=3)
        entry=tk.Entry(form,width=54)
        entry.grid(row=i,column=1,sticky='ew',padx=8)
        fields.append(entry)
    form.columnconfigure(1,weight=1)
    bar=tk.Frame(win,bg='#171326')
    bar.pack(pady=8)
    only=tk.BooleanVar(win)
    table=ttk.Treeview(win,columns=('title','views','likes','ratio','score','chosen'),show='headings',height=8,selectmode='browse')
    for key,title,width in zip(table['columns'],('Fikir','İzlenme','Beğeni','Oran','Puan ↓','Seçim'),(210,100,95,78,72,93)):
        table.heading(key,text=title)
        table.column(key,width=width,anchor='w' if key=='title' else 'center')
    table.pack(fill='both',expand=True,padx=14)
    status=tk.StringVar(win)
    tk.Label(win,textvariable=status,bg='#171326',fg='white').pack(pady=6)
    label('Deneme puanı · 10 × log₁₀(izlenme), en çok 60 puan. Her %1 beğeni oranı 4 puan, en çok 40 puan. Yayın yaşı ve büyüme hızı hesaba katılmaz.')
    label('Üretim seçimi yalnızca kısa listeye ekler. Video yayınlamaz veya jeton harcamaz.')
    records={}
    def reset():
        for field in fields:field.delete(0,'end')
        table.selection_remove(*table.selection())
        fields[0].focus_set()
    def refresh(code=None):
        table.delete(*table.get_children())
        records.clear()
        for row in ranked(db,only.get()):
            k,url,title,v,l,selected,date=row
            records[k]=row
            table.insert('', 'end',iid=k,values=(title,v,l,f'%{100*l/v:.2f}',score(v,l),'Seçildi' if selected else '—'))
        status.set(f'{len(records)} aday')
        if code in records:
            table.selection_set(code)
            table.see(code)
    def selected():
        ids=table.selection()
        return records.get(ids[0]) if ids else None
    def fill(event):
        row=selected()
        if not row:return
        for field,value in zip(fields,row[1:5]):
            field.delete(0,'end')
            field.insert(0,value)
        status.set('Son ölçüm · '+row[-1]+' UTC')
    table.bind('<<TreeviewSelect>>',fill)
    def store():
        try:
            key=save(db,*(f.get() for f in fields))
            only.set(False)
            refresh(key)
        except (ValueError,sqlite3.Error) as exc:
            messagebox.showerror('Kaydedilemedi',str(exc),parent=win)
    def change(delete=False):
        row=selected()
        if not row:
            status.set('Önce listeden bir aday seç.')
            return
        if delete and not messagebox.askyesno('Sil',row[2]+' listeden silinsin mi?',parent=win):return
        with db:
            db.execute('DELETE FROM candidates WHERE code=?' if delete else
                       'UPDATE candidates SET chosen=1-chosen WHERE code=?',(row[0],))
        reset()
        refresh(row[0])
    for name,fn in [('Kaydet / güncelle',store),('Yeni',reset),('Üretim seçimini değiştir',change),('Sil',lambda:change(True))]:
        tk.Button(bar,text=name,command=fn,bg='#c6abff',pady=4).pack(side='left',padx=3)
    tk.Checkbutton(bar,text='Yalnız seçilenler',variable=only,command=lambda:(reset(),refresh())).pack(side='left')
    refresh()
