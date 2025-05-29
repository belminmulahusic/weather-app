<script lang="ts">
	import NavBar from '$lib/components/NavBar.svelte';
	import WeatherTile from '$lib/components/WeatherTile.svelte';
	import mockup_data from '../lib/mockup_data.json';
	import Search from '$lib/components/Search.svelte';
	let showFav: boolean = false;
	let showSearch: boolean = false;

	let cities = {
		locations: [...mockup_data.locations]
	};

	function deleteCity(name: string) {
		cities.locations = cities.locations.filter((loc) => loc.name !== name);
		console.log(cities);
	}

	function toggleCityFav(name: string) {
		cities.locations = cities.locations.map((loc) => {
			if (loc.name === name) {
				return {
					...loc,
					isFavorite: !loc.isFavorite
				};
			}
			return loc;
		});
		console.log(cities);
	}

	async function saveList() {
		console.log('Saved list (mockup)');
		try {
			const response = await fetch('http://localhost:3001/update', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify(cities)
			});

			if (!response.ok) {
				throw new Error(`Server error: ${response.status}`);
			}

			const data = await response.json();
			console.log('Liste erfolgreich gespeichert:', data);
		} catch (error) {
			console.error('Fehler beim Speichern der Liste:', error);
		}
	}

	function cancelSearch() {
		showSearch = false;
	}
</script>

<div
	class="flex min-h-screen flex-col items-center justify-center bg-[#133c55] px-4 py-6 text-white"
>
	{#if showSearch}
		<Search {cancelSearch} />
	{:else}
		<img src="/logo.png" alt="App Logo" class="mb-6 h-auto w-100" />

		<NavBar
			onToggleFav={() => (showFav = !showFav)}
			onAdd={() => (showSearch = !showSearch)}
			onSave={saveList}
		/>
		<div
			class="flex max-h-[800px] w-full max-w-6xl flex-col space-y-4 overflow-y-auto rounded-2xl bg-[#386fa4] p-8 shadow-2xl"
		>
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each showFav ? cities.locations.filter((loc) => loc.isFavorite) : cities.locations as location (location.name)}
					<WeatherTile
						city={location.name}
						temperature={location.temperature}
						isFav={location.isFavorite}
						descr={location.weather_description}
						onDelete={deleteCity}
						onFav={toggleCityFav}
					/>
				{/each}
			</div>
		</div>
	{/if}
</div>
