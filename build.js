// Downloads the food photos (Open Images, CC BY 2.0, credited on the plan page), crops them square and draws the app icons.
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
const P = {
  noodles: '2339605c43ba1a35', friedrice: '00c6de83085dd4cd', schezwan: '1913edc94e829ceb', pulao: '290cf6285d87923f', penne: '474e56e0860016b9', macaroni: '5dbb65e7f08a6c39',
  paratha: '2401e305e558d676', quesadilla: '60d731d22e91a8f9', vegwrap: '236fe8906f6e50e2', chickenroll: '0419a8858234cb92', vegburger: '12d3473fa0cdbf7d', sandwich: '1807dd26fa0f5e87', pizza: '0c159f09b863b723',
  fries: '0db3a4908be98445', onionrings: '1f9741351567d71d', pakora: '1bfca20e4fb1d6f2', springroll: '45124b4c48d444a7', momos: '1c0e6655e424bc9d', friedmomos: '12a15f78b30922c4', tikki: '18c68265cf55300c', chicken: '0e1af943035b2f80', wings: 'ed6f39d7d2ffc2f7', corn: '116585728cdc0657', popcorn: '375780c2cc630038',
  chai: '1293e16aab785aca', coffee: 'fdddf808f238c1fa', hotchoc: '2a28a37db2df5465', lassi: '1cd1629d3ced1559', mango: '11cae5bd17e64c80', lime: '20aec071a8260aac', icedtea: '0058e2b10cee7ef9', chocshake: '16de13993417cfd3',
  brownie: '0a7e2df02a551740', cookie: '0b8d7fb48d4f17b9', toast: '101ee893f832e8f0', donuts: '038b00c019d334cd', cheesecake: '0341aa69802aadfe', icecream: '00e42f7729d3e3c8', gulabjamun: 'validation/5136837da5dd3d8a', waffle: '11babf1bbdd39e51', choccake: '09a3e73af8ef017b',
};
await mkdir('public/img', { recursive: true });
const get = async id => {
  const r = await fetch(`https://open-images-dataset.s3.amazonaws.com/${id.includes('/') ? id : 'test/' + id}.jpg`);
  if (!r.ok) throw new Error(`${id}: ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
};
await Promise.all(Object.entries(P).map(async ([name, id]) => {
  const src = await get(id), save = (w, h, q, to) => sharp(src).resize(w, h).jpeg({ quality: q, mozjpeg: true }).toFile(`public/img/${to}.jpg`);
  await save(360, 360, 76, name);
  await save(760, 760, 78, `${name}-l`);
  if (name === 'noodles') await save(1024, 640, 80, 'hero');
}));
const icon = await readFile('public/icon.svg');
for (const s of [180, 192, 512]) await sharp(icon, { density: 300 }).resize(s, s).png().toFile(`public/icon-${s}.png`);
