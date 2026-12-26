<div class="candle" aria-hidden="true">
	<svg viewBox="0 0 60 190">
		<defs>
			<linearGradient id="wax">
				<stop stop-color="#8d6b36" />
				<stop offset=".4" stop-color="#f3dfae" />
				<stop offset="1" stop-color="#7e5a2a" />
			</linearGradient>
			<radialGradient id="flame" cy=".7">
				<stop stop-color="#fffbe0" />
				<stop offset=".5" stop-color="#ffd15c" />
				<stop offset="1" stop-color="#e8741c" />
			</radialGradient>
			<linearGradient id="brass">
				<stop stop-color="#3d2609" />
				<stop offset=".35" stop-color="#d9aa4c" />
				<stop offset="1" stop-color="#3a2408" />
			</linearGradient>
		</defs>
		<path
			class="flame"
			d="M30 2c9 16 13 25 9 34c-3 7-15 7-18 0c-4-9 3-18 9-34z"
			fill="url(#flame)"
		/>
		<path d="M30 34v14" stroke="#2a1608" stroke-width="2" />
		<path d="M14 50q8-6 16-3t16 0v112H14z" fill="url(#wax)" />
		<path
			d="M15 52c-4 12-3 30 0 38c4 4 5-8 5-18M44 50c5 8 3 24 1 28c-4 2-4-8-4-14"
			fill="#ecd6a2"
		/>
		<path d="M4 158h52l-6 13H10zM-2 178q32-12 64 0v12H-2zM24 168h12v12H24z" fill="url(#brass)" />
	</svg>
</div>

<style>
	.candle {
		position: relative;
		width: 60px;
		height: 190px;
	}

	.candle::before {
		content: '';
		position: absolute;
		inset: -220px -260px auto;
		height: 560px;
		border-radius: 50%;
		background: radial-gradient(
			closest-side,
			rgb(255 190 90 / 42%),
			rgb(255 140 40 / 14%) 50%,
			transparent
		);
		pointer-events: none;
		animation: glow 5s ease-in-out infinite;
	}

	svg {
		position: relative;
		display: block;
		overflow: visible;
	}

	.flame {
		transform-origin: 30px 38px;
		animation: flicker 5s ease-in-out infinite;
	}

	@keyframes flicker {
		0%,
		100% {
			transform: none;
		}
		20% {
			transform: skewX(3deg) scaleY(1.05);
		}
		45% {
			transform: skewX(-2deg) scaleY(0.95);
		}
		70% {
			transform: skewX(1deg) scaleY(1.03);
		}
	}

	@keyframes glow {
		0%,
		100% {
			opacity: 1;
		}
		45% {
			opacity: 0.86;
		}
		70% {
			opacity: 0.95;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.flame,
		.candle::before {
			animation: none;
		}
	}
</style>
