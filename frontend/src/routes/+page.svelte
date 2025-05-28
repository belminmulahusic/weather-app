<script lang="ts">
	import NavBar from '$lib/components/NavBar.svelte';
	import WeatherTile from '$lib/components/WeatherTile.svelte';
</script>

<div
	class="flex min-h-screen flex-col items-center justify-center bg-[#133c55] px-4 py-6 text-white"
>

	<img src="/logo.png" alt="App Logo" class="mb-6 h-auto w-100" />
	<NavBar />
	<div
		class="flex max-h-[800px] w-full max-w-6xl flex-col space-y-4 overflow-y-auto rounded-2xl bg-[#386fa4] p-8 shadow-2xl"
	>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
			<WeatherTile city="Gießen" temperature="14" isFav={true} descr="rainy" />
			<WeatherTile city="Steindorf" temperature="20" isFav={true} descr="snowing" />
			<WeatherTile city="Frankfurt" temperature="19" isFav={true} descr="cloudy" />
			<WeatherTile city="Luxembourg-City" temperature="17" isFav={true} descr="sunny_cloudy" />
			<WeatherTile city="Barcelona" temperature="17" isFav={true} descr="sunny" />
		</div>
	</div>
</div>
