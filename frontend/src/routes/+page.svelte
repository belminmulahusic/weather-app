<script lang="ts">
	import WeatherTile from '$lib/components/WeatherTile.svelte';
</script>

<div
	class="flex min-h-screen flex-col items-center justify-center bg-[#133c55] px-4 py-6 text-white"
>
	<img src="/logo.png" alt="App Logo" class="mb-6 h-auto w-100" />
	<div
		class="flex max-h-[800px] w-full max-w-6xl flex-col space-y-4 overflow-y-auto rounded-2xl bg-[#386fa4] p-8 shadow-2xl"
	>
		<WeatherTile city="Gießen" temperature="14" isFav={true} />
	</div>
</div>
