// Draws the wood, leather and parchment textures and cuts the homeland maps out of
// MapSvg.svg. The results are committed; run `npm run images` to redraw them.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { PLACES } from '../src/lib/places.js';

const noise = (width, height, frequency, octaves, seed, rest, base = '') =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
		<filter id="f" x="0" y="0" width="100%" height="100%">
			<feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="${octaves}" seed="${seed}" stitchTiles="stitch"/>${rest}
		</filter>${base && `<rect width="100%" height="100%" fill="${base}"/>`}<rect width="100%" height="100%" filter="url(#f)"/>
	</svg>`;
const stain = (rgb, gain, offset) =>
	`<feColorMatrix values="${rgb.map((c) => `0 0 0 0 ${c}`).join(' ')} ${gain} 0 0 0 ${offset}"/>`;
const grain = stain([0.07, 0.03, 0.01], 2.6, -0.95);

const textures = {
	'oak-across': [1024, 512, noise(1024, 512, '.004 .11', 5, 4, grain, '#6b4323')],
	'oak-upright': [512, 1024, noise(512, 1024, '.10 .004', 5, 9, grain, '#3f2814')],
	parchment: [
		900,
		900,
		noise(900, 900, '.011', 5, 5, stain([0.48, 0.29, 0.09], 1.5, -0.62), '#e6d3a3')
	],
	leather: [
		300,
		300,
		noise(
			300,
			300,
			'.5',
			3,
			2,
			'<feDiffuseLighting surfaceScale="1.5" lighting-color="#fff"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>'
		),
		noise(300, 300, '.03 .012', 4, 11, stain([0.1, 0.05, 0.02], 2.2, -1.2))
	]
};

const map = (await readFile('src/lib/images/MapSvg.svg', 'utf8')).replace(
	'width="100%" height="100%"',
	'width="4600" height="3450"'
);

const browser = await chromium.launch();
const page = await browser.newPage();
await page.evaluate(() => {
	window.load = async (svg) => {
		const image = new Image();
		image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
		await image.decode();
		return image;
	};
	window.canvas = (width, height) =>
		Object.assign(document.createElement('canvas'), { width, height }).getContext('2d');
});

async function save(path, dataUrl) {
	await writeFile(path, Buffer.from(dataUrl.split(',')[1], 'base64'));
}

await mkdir('src/lib/textures', { recursive: true });
await mkdir('src/lib/images/maps', { recursive: true });

for (const [name, [width, height, base, wear]] of Object.entries(textures)) {
	const dataUrl = await page.evaluate(
		async ([width, height, base, wear]) => {
			const context = window.canvas(width, height);
			context.drawImage(await window.load(base), 0, 0);
			if (wear) {
				// Keep only the shadows, so one image can sit over any dye colour.
				const pixels = context.getImageData(0, 0, width, height);
				for (let i = 0; i < pixels.data.length; i += 4) {
					pixels.data[i + 3] = 255 - pixels.data[i];
					pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = 0;
				}
				context.putImageData(pixels, 0, 0);
				context.drawImage(await window.load(wear), 0, 0);
			}
			return context.canvas.toDataURL('image/webp', 0.7);
		},
		[width, height, base, wear]
	);
	await save(`src/lib/textures/${name}.webp`, dataUrl);
}

// The map is only parsed once because it is large.
const crops = [
	['src/lib/images/map-window.webp', 0.5055, 0.4278, 560, 560, 1650],
	...Object.entries(PLACES).map(([name, { x, y }]) => [
		`src/lib/images/maps/${name}.webp`,
		x,
		y,
		976,
		524,
		4600
	]),
	['src/lib/images/middle-earth.webp', 0.5, 0.5, 2800, 2100, 2800]
];
await page.evaluate(async (svg) => (window.map = await window.load(svg)), map);
for (const [path, x, y, width, height, scale] of crops) {
	const dataUrl = await page.evaluate(
		([x, y, width, height, scale]) => {
			const context = window.canvas(width, height);
			context.drawImage(
				window.map,
				width / 2 - x * scale,
				height / 2 - y * scale * 0.75,
				scale,
				scale * 0.75
			);
			return context.canvas.toDataURL('image/webp', 0.75);
		},
		[x, y, width, height, scale]
	);
	await save(path, dataUrl);
}

await browser.close();
