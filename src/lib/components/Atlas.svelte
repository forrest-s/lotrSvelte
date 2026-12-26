<script module>
	import middleEarth from '../images/middle-earth.webp?url';

	/** The large map is only downloaded once someone reaches for it. */
	export function loadMap() {
		const image = new Image();
		image.src = middleEarth;
		return image.decode().catch(() => {});
	}
</script>

<script>
	import { tick } from 'svelte';

	/**
	 * All of Middle-earth, which can be magnified and moved around. It fills the nearest
	 * positioned element. Children marked with data-marker keep their size.
	 */
	let { home = { x: 0.5, y: 0.5 }, closer = $bindable(false), children } = $props();

	let land, sheet;

	export function position() {
		return { x: land.scrollLeft, y: land.scrollTop };
	}

	export function move(x, y) {
		land.scrollBy(x, y);
	}

	/** Moves the map just enough to bring all of an element into view. */
	export function reveal(element) {
		const margin = 8;
		const view = land.getBoundingClientRect();
		const { left, right, top, bottom } = element.getBoundingClientRect();
		const overflow = (start, end) => Math.min(start - margin, 0) + Math.max(end + margin, 0);
		land.scrollBy({
			left: overflow(left - view.left, right - view.right),
			top: overflow(top - view.top, bottom - view.bottom),
			behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
		});
	}

	/** Magnifies the map around a point, given as fractions of its size, or shows it all. */
	export async function magnify({ x, y } = home) {
		const before = sheet.getBoundingClientRect();
		sheet.getAnimations({ subtree: true }).forEach((zoom) => zoom.cancel());
		closer = !closer;
		await tick();
		if (closer) {
			land.scrollLeft = x * sheet.offsetWidth - land.clientWidth / 2;
			land.scrollTop = y * sheet.offsetHeight - land.clientHeight / 2;
		}
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) zoomFrom(before);
	}

	/** Grows or shrinks the map from where it was to where it is now. */
	function zoomFrom(before) {
		const after = sheet.getBoundingClientRect();
		const start = before.width / after.width;
		if (Math.abs(start - 1) < 0.01) return;

		// The one point that stays still while everything else moves towards or away from it.
		const x = (before.left - after.left) / (1 - start);
		const y = (before.top - after.top) / (1 - start);
		sheet.style.transformOrigin = `${x}px ${y}px`;

		// Each step multiplies the size by the same amount, which looks like a steady zoom.
		const scales = Array.from({ length: 31 }, (_, i) => start ** (1 - i / 30));
		const timing = { duration: 700, easing: 'ease-in-out' };
		sheet.animate({ transform: scales.map((scale) => `scale(${scale})`) }, timing);
		// Markers keep their size.
		for (const marker of sheet.querySelectorAll('[data-marker]')) {
			marker.animate({ scale: scales.map((scale) => 1 / scale) }, timing);
		}
	}

	// Touch screens move the map by themselves, but a mouse has to be followed.
	let dragged = false;

	function onpointermove({ pointerType, buttons, movementX, movementY }) {
		if (!closer || pointerType !== 'mouse' || buttons !== 1) return;
		if (movementX || movementY) dragged = true;
		land.scrollBy(-movementX, -movementY);
	}

	/** Letting go after moving the map is not a click on whatever is there. */
	function ignoreDrag(event) {
		if (dragged) event.stopPropagation();
	}

	function clickMap({ target, clientX, clientY }) {
		if (target.closest('button')) return;
		const { left, top, width, height } = sheet.getBoundingClientRect();
		magnify({ x: (clientX - left) / width, y: (clientY - top) / height });
	}
</script>

<div class={['land', { closer }]} bind:this={land}>
	<!-- Pages with a map also have a button that magnifies it. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div
		class="sheet"
		bind:this={sheet}
		onclick={clickMap}
		onclickcapture={ignoreDrag}
		onpointerdown={() => (dragged = false)}
		{onpointermove}
	>
		<img src={middleEarth} alt="" width="2800" height="2100" loading="lazy" draggable="false" />
		{@render children?.()}
	</div>
</div>

<style>
	.land {
		position: absolute;
		inset: 0.75rem;
		display: grid;
		overflow: hidden;
		border: 2px solid transparent;
		outline: 1px solid transparent;
		outline-offset: 3px;
		container-type: size;
		transition:
			border-color 0.7s,
			outline-color 0.7s;
	}

	/* All of Middle-earth, as large as the pages allow. */
	.sheet {
		position: relative;
		width: min(100cqw, 100cqh * 4 / 3);
		aspect-ratio: 4 / 3;
		margin: auto;
		cursor: zoom-in;
	}

	.closer {
		overflow: auto;
		overscroll-behavior: contain;
		border-color: #4d3413;
		outline-color: #4d3413;
		scrollbar-width: none;
	}

	.closer .sheet {
		width: 2000px;
		cursor: grab;
	}

	.closer .sheet:active {
		cursor: grabbing;
	}

	/* Magnified, the map brings its own parchment, so the stains move along with the land. */
	.sheet::before {
		content: '';
		position: absolute;
		inset: 0;
		background: #e6d3a3 url('../textures/parchment.webp');
		opacity: 0;
		transition: opacity 0.7s;
	}

	.closer .sheet::before {
		opacity: 1;
	}

	.sheet img {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		opacity: 0.88;
	}

	@media (prefers-reduced-motion: reduce) {
		.sheet::before {
			transition: none;
		}
	}
</style>
