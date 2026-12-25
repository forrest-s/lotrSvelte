<script>
	import CharacterCard from '#lib/components/CharacterCard.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>{data.character.name}</title>
</svelte:head>

{#key data.character._id}
	<CharacterCard character={data.character} />
{/key}
