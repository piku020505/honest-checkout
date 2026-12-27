// Downloads the food photos (Open Images, CC BY 2.0, credited on the plan page) and crops them square.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
const P = { noodles: '2339605c43ba1a35', fries: '0db3a4908be98445', sandwich: '1807dd26fa0f5e87', toast: '101ee893f832e8f0', popcorn: '375780c2cc630038', chai: '1293e16aab785aca', coffee: 'fdddf808f238c1fa', lassi: '1cd1629d3ced1559', brownie: '0a7e2df02a551740', cookie: '0b8d7fb48d4f17b9' };
await mkdir('public/img', { recursive: true });
await Promise.all(Object.entries(P).map(async ([name, id]) => {
  const r = await fetch(`https://open-images-dataset.s3.amazonaws.com/test/${id}.jpg`);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  await sharp(Buffer.from(await r.arrayBuffer())).resize(440, 440).jpeg({ quality: 78, mozjpeg: true }).toFile(`public/img/${name}.jpg`);
}));
