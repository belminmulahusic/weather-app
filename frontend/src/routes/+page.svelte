<script lang="ts">
	import { onMount } from 'svelte';
	import NavBar from '$lib/components/NavBar.svelte';
	import WeatherTile from '$lib/components/WeatherTile.svelte';
	import Search from '$lib/components/Search.svelte';
	let showFav: boolean = false;
	let showSearch: boolean = false;
	let isActive: boolean = true;

	type Location = {
		name: string;
		temperature: number;
		isFavorite: boolean;
		description: string;
	};

	let cities: { locations: Location[] } = {
		locations: []
	};

	onMount(() => {
		getList();

		const interval = setInterval(() => {
			getList();
		}, 30000);

		const handleVisibilityChange = () => {
			if (document.visibilityState === 'visible') {
				isActive = true;
				getList();
			} else {
				isActive = false;
			}
		};

		document.addEventListener('visibilitychange', handleVisibilityChange);

		return () => {
			clearInterval(interval);
			document.removeEventListener('visibilitychange', handleVisibilityChange);
		};
	});

	function deleteCity(name: string) {
		cities.locations = cities.locations.filter((loc) => loc.name !== name);
		saveList();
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
		saveList();
	}

	async function saveList() {
		try {
			const token = localStorage.getItem('pb_token');
			const response = await fetch('http://localhost:3001/update', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ cities, token })
			});

			if (!response.ok) {
				throw new Error(`Server error: ${response.status}`);
			}
		} catch (error) {
			console.error('Fehler beim Speichern der Liste:', error);
		}
	}

	async function getList() {
		if (isActive) {
			try {
				const token = localStorage.getItem('pb_token');
				if (!token) {
					throw new Error('Kein pb_token im localStorage gefunden');
				}

				const response = await fetch('http://localhost:3001/getlist', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify({ token })
				});

				if (!response.ok) {
					throw new Error(`Server error: ${response.status}`);
				}

				const newCities = await response.json();
				cities = newCities;
			} catch (error) {
				console.error('Fehler beim Laden der Liste:', error);
			}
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
		<Search {cancelSearch} updateList={getList} />
	{:else}
		<img src="/logo.png" alt="App Logo" class="mb-6 h-auto w-100" />

		<NavBar
			onToggleFav={() => (showFav = !showFav)}
			onAdd={() => {
				showSearch = !showSearch;
				saveList();
			}}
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
						descr={location.description}
						onDelete={deleteCity}
						onFav={toggleCityFav}
					/>
				{/each}
			</div>
		</div>
	{/if}
</div>
