<script>
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from './Logo.svelte';
	import github from '#lib/images/github.svg';
</script>

<header>
	<section class="top">
		<Logo />
	</section>

	<nav>
		<ul>
			<li aria-current={page.url.pathname === '/' ? 'page' : undefined}>
				<a href={resolve('/')}>Home</a>
			</li>
			<li aria-current={page.url.pathname.startsWith('/fellowship') ? 'page' : undefined}>
				<a href={resolve('/fellowship')}>The Fellowship</a>
			</li>
			<li aria-current={page.url.pathname.startsWith('/characters') ? 'page' : undefined}>
				<a href={resolve('/characters')}>All Characters</a>
			</li>
		</ul>
	</nav>

	<section class="bottom">
		<a href="https://github.com/forrest-s/lotrSvelte">
			<img src={github} alt="GitHub" />
		</a>
	</section>
</header>

<style>
	header {
		grid-area: 1/1/3/2;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.bottom a {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.bottom a img {
		height: 3rem;
	}

	nav {
		display: flex;
		flex-direction: column;
		justify-content: center;
		--background: #2a3527;
	}

	ul {
		position: relative;
		padding: 0;
		margin: 0;
		height: 15em;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: flex-end;
		list-style: none;
		background-color: var(--color-card-paragraph);
		background-size: contain;
	}

	li {
		position: relative;
		height: 100%;
		width: 100%;
		color: var(--color-text-2);
	}

	li[aria-current='page'] a {
		color: var(--color-accent);
		font-size: 1.1rem;
	}

	li[aria-current='page']::before {
		--size: 10px;
		content: '';
		width: 100%;
		height: 0;
		position: absolute;
		left: 0;
		top: calc(50% - var(--size));
		border: var(--size) solid transparent;
		border-left: var(--size) solid var(--color-accent);
	}

	nav a {
		display: flex;
		height: 100%;
		align-items: center;
		justify-content: flex-end;
		padding: 0 0.5rem;
		color: var(--color-light-shade);
		font-weight: 700;
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		text-decoration: none;
		transition: color 0.2s linear;
	}

	a:hover {
		font-size: 1.1rem;
		color: var(--color-accent);
		text-decoration: underline;
		opacity: 0.5;
	}

	@media (max-width: 1024px) {
		header {
			grid-area: 1/1/2/2;
			flex-flow: row wrap;
			align-items: center;
			background-color: var(--color-bg);
		}

		.top {
			width: 8rem;
			padding: 0.5rem 1rem;
		}

		.bottom {
			padding: 0.5rem 1rem;
		}

		.bottom a img {
			height: 2.5rem;
		}

		nav {
			flex: 1;
		}

		ul {
			flex-direction: row;
			height: 3.5rem;
		}

		li {
			flex: 1;
		}

		li[aria-current='page']::before {
			content: none;
		}

		nav a,
		li[aria-current='page'] a {
			justify-content: center;
			text-align: center;
			font-size: 0.8rem;
		}

		li[aria-current='page'] a {
			box-shadow: inset 0 -0.25rem var(--color-accent);
		}
	}

	@media (max-width: 640px) {
		/* The links get their own row below the logo. */
		nav {
			order: 1;
			flex-basis: 100%;
		}

		ul {
			height: 3rem;
		}

		nav a,
		li[aria-current='page'] a {
			font-size: 0.75rem;
			letter-spacing: 0.05em;
		}
	}
</style>
