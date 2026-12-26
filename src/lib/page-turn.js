const TIME = 450;
// However many pages turn, the last one starts within this time.
const LONGEST_WAIT = 1100;
// Keeps the turning pages stacked in order, like the thickness of paper.
const PAPER = 0.2;

/** One half (or all) of a spread, cut out of a full copy of it. */
function piece(copy, { width, height }, side) {
	const box = document.createElement('div');
	const half = side === 'whole' ? width : width / 2;
	box.style.cssText = `position:absolute;top:0;left:${side === 'right' ? half : 0}px;width:${half}px;height:${height}px;overflow:hidden;backface-visibility:hidden`;
	const sheet = copy.cloneNode(true);
	sheet.style.cssText = `position:absolute;top:0;left:${side === 'right' ? -half : 0}px;width:${width}px;height:${height}px`;
	box.append(sheet);
	return box;
}

/**
 * Plays every page turning between two spreads over `spread`, which already shows the
 * new one. `copyOf` gives a copy of the spread with a certain number. Returns a
 * function that ends it early.
 */
export function turnPages(spread, { from, to, single, copyOf }) {
	const size = spread.getBoundingClientRect();
	const forward = to > from;
	const first = Math.min(from, to);
	const count = Math.abs(to - from);
	const copies = Array.from({ length: count + 1 }, (_, i) => copyOf(first + i));

	const stage = document.createElement('div');
	stage.setAttribute('aria-hidden', 'true');
	stage.inert = true;
	stage.style.cssText = `position:absolute;z-index:3;top:${spread.offsetTop}px;left:${spread.offsetLeft}px;width:${size.width}px;height:${size.height}px;perspective:2600px`;

	// What the turning pages land on keeps its old text until it is covered.
	const old = copies[forward ? 0 : count];
	if (!single) stage.append(piece(old, size, forward ? 'left' : 'right'));
	else if (!forward) stage.append(piece(old, size, 'whole'));

	const pages = document.createElement('div');
	pages.style.cssText = 'position:absolute;inset:0;transform-style:preserve-3d';
	const leaves = copies.slice(0, -1).map((copy, i) => {
		const leaf = document.createElement('div');
		leaf.style.cssText = `position:absolute;inset:0;transform-style:preserve-3d;transform-origin:${single ? '0' : '50%'} 50%`;
		if (single) {
			leaf.append(piece(copy, size, 'whole'));
		} else {
			// The right-hand page, with the next left-hand page on its back.
			const back = piece(copies[i + 1], size, 'left');
			back.style.left = `${size.width / 2}px`;
			back.style.transform = 'rotateY(180deg)';
			leaf.append(piece(copy, size, 'right'), back);
		}
		return leaf;
	});
	pages.append(...leaves);
	stage.append(pages);
	spread.after(stage);

	const wait = Math.min(120, LONGEST_WAIT / count);
	const animations = leaves.map((leaf, i) => {
		const delay = (forward ? i : count - 1 - i) * wait;
		// Pages buried in either stack are not drawn, which keeps long jumps smooth.
		leaf.style.visibility = 'hidden';
		leaf.animate(
			{ visibility: ['visible', 'visible'] },
			{ delay: delay - wait - 50, duration: TIME + 2 * wait + 100 }
		);
		const lift = `translateZ(${(count - i) * PAPER}px)`;
		// On a single page, a turned leaf swings out of sight instead of landing.
		const angles = [0, single ? -92 : -180];
		if (!forward) angles.reverse();
		return leaf.animate(
			{ transform: angles.map((angle) => `rotateY(${angle}deg) ${lift}`) },
			{
				duration: TIME,
				delay,
				easing: 'ease-in-out',
				fill: 'both'
			}
		);
	});
	const end = () => stage.remove();
	animations.at(forward ? -1 : 0).onfinish = end;
	return end;
}
