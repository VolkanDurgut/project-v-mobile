'use strict'
// Offline only. No credentials, provider transport or output media.
const { task } = require('./pilot.cjs')
function preview(data, firstOnly=false, build=false) {
  let pos = 0
  function jpeg() {
    const len = data.readUInt32BE(pos)
    pos += 4
    const bytes = data.subarray(pos, pos + len)
    pos += len
    if (len < 4 || bytes.length !== len || bytes.readUInt16BE() !== 0xffd8 ||
        bytes.readUInt16BE(len - 2) !== 0xffd9 || Math.ceil(len / 3)*4 + 23 >= 16000000)
      throw Error('INVALID_INPUT')
    return 'data:image/jpeg;base64,' + bytes.toString('base64')
  }
  const face = jpeg(), first = jpeg()
  if (firstOnly) {
    if (pos !== data.length || face === first) throw Error('INVALID_PAIR')
    const {model_name, inputs} = task(face, null, first)
    if (model_name !== 'product-to-model' || inputs.face_reference !== face ||
        inputs.product_image !== first || inputs.num_images !== 1 ||
        inputs.generation_mode !== 'balanced' || inputs.resolution !== '1k' ||
        inputs.aspect_ratio !== '9:16' || !inputs.return_base64) throw Error('INVALID_FIRST')
    if (build) return {model_name,inputs}
    return {model:model_name, mode:inputs.generation_mode, resolution:inputs.resolution,
      ratio:inputs.aspect_ratio, images:inputs.num_images, liveLimit:0}
  }
  const second = jpeg()
  const result = pos < data.length ? jpeg() : null
  if (pos !== data.length || new Set([face, first, second, result]).size !== 4) throw Error('INVALID_SET')
  const a = task(face, null, first)
  const base = result || 'PENDING_FIRST_RESULT'
  const b = task(null, base, second)
  if (a.inputs.face_reference !== face || a.inputs.product_image !== first ||
      b.inputs.product_image !== second || b.inputs.model_image !== base || 'face_reference' in b.inputs)
    throw Error('INVALID_MAPPING')
  if (build) {
    if (!result || b.model_name !== 'tryon-max' || !b.inputs.return_base64 ||
        b.inputs.resolution !== '1k' || b.inputs.generation_mode !== 'balanced')
      throw Error('INVALID_SECOND')
    return b
  }
  return [a,b].map(({model_name, inputs}) => ({
    model:model_name, mode:inputs.generation_mode, resolution:inputs.resolution,
    ratio:inputs.aspect_ratio, pending:inputs.model_image === 'PENDING_FIRST_RESULT'
  }))
}
module.exports.secondTask=data=>preview(data,false,true)
module.exports.firstTask=data=>preview(data,true,true)
if (require.main === module) {
  try { process.stdout.write(JSON.stringify(preview(require('node:fs').readFileSync(0), process.argv[2] === '--first'))) }
  catch { process.exitCode = 1 }
}
