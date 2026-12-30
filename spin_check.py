"""Offline pilot checks and optional accounting for one Outfit Spin attempt."""
import argparse
from decimal import Decimal
from pathlib import Path
import re
import subprocess


def amount(value):
    if not re.fullmatch(r'[0-9]{1,7}([.,][0-9]{1,8})?', value):
        raise ValueError('Negatif olmayan bir sayı gir.')
    return Decimal(value.replace(',', '.'))


def receipt(credits, unit_usd, motion_usd):
    units, rate, motion = map(amount, (credits, unit_usd, motion_usd))
    if units and not rate:
        raise ValueError('Kullanılan kredinin birim bedelini doğrula.')
    return units * rate, motion, units * rate + motion


def check():
    from spin_http import LIVE_MILLI_USD
    limit = subprocess.check_output(['node','spin-once.cjs','--limit'],
                                    cwd=Path(__file__).resolve().parent, timeout=10)
    if limit.strip()!=b'0' or LIVE_MILLI_USD!=0:
        raise ValueError('Harcama kilitlerini incele.')
    print('FASHN ve fal.ai canlı limitleri 0. İkinci giydirme simülasyonda.')
    print('1 selfie + 2 farklı kombin. Her fotoğrafta tek kombin. Hareket için izinli 9 sn çekim.')
    print('Girdi kontrolü için python -B spin_inputs.py komutunu kullan.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--olcum', action='store_true', help='Tek denemenin sağlayıcı tüketimini hesapla')
    args = parser.parse_args()
    try:
        check()
        if args.olcum:
            print('Yalnız bu denemenin kullanımı. Ücretli tekrarları dahil et. Bakiye yüklemesini ekleme.')
            still, motion, total = receipt(input('FASHN harcanan kredi > '),
                                           input('USD/kredi > '), input('fal.ai toplam USD > '))
            print(f'Bildirilen kullanım · FASHN {still:f} + fal.ai {motion:f} = {total:f} USD')
        else:
            print('Harcama ölçülmedi. Sonradan ölçmek için --olcum ekle.')
    except (EOFError, ValueError, OSError, subprocess.SubprocessError) as exc:
        parser.error(str(exc))
