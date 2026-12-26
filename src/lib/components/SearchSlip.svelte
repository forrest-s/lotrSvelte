<script>
	import { resolve } from '$app/paths';

	let { value = $bindable(''), onsubmit = undefined } = $props();
</script>

<!-- Works from any page: the library reads ?q= when it opens. -->
<form action={resolve('/')} role="search" {onsubmit}>
	<label class="visually-hidden" for="search">Search characters by name</label>
	<input
		class="parchment"
		id="search"
		type="search"
		name="q"
		placeholder="Whom do you seek?"
		autocomplete="off"
		bind:value
	/>
</form>

<style>
	form {
		filter: drop-shadow(0 5px 6px rgb(0 0 0 / 65%));
	}

	input {
		width: 100%;
		min-height: 3.5rem;
		padding: 0.5rem 1.4rem;
		border: 0;
		border-radius: 0;
		font-size: 1.4rem;
		appearance: none;
		/* A torn scrap of parchment. */
		clip-path: polygon(
			0 5%,
			3% 0,
			30% 4%,
			62% 0,
			98% 4%,
			100% 20%,
			99% 60%,
			100% 97%,
			70% 100%,
			41% 96%,
			8% 100%,
			0 95%,
			1% 50%
		);
	}

	input::placeholder {
		color: #5d4322;
		font-style: italic;
		opacity: 1;
	}

	/* The torn edge would clip an outline, so the focus ring is drawn inside. */
	input:focus-visible {
		outline: 3px solid var(--rubric);
		outline-offset: -7px;
	}
</style>
