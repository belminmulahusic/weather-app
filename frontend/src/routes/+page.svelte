<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { fade } from 'svelte/transition';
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
		showFav = false;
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
			out:fade={{ duration: 300 }}
			in:fade={{ duration: 300 }}
			class="flex max-h-[800px] w-full max-w-4xl flex-col space-y-4 overflow-y-auto rounded-2xl bg-[#386fa4] p-4 shadow-2xl"
		>
			{#if (showFav ? cities.locations.filter((loc) => loc.isFavorite).length : cities.locations.length) === 0}
				<div
					in:fade={{ duration: 300, delay: 500 }}
					class="flex w-full items-center justify-center rounded-xl bg-[#28527a] px-4 py-2 text-center text-lg font-semibold text-white shadow-inner"
				>
					{#if showFav}
						You have no favourite cities.
					{:else}
						No cities available. Add some using the 'Add new city' button.
					{/if}
				</div>
			{:else}
				<div
					in:fade={{ duration: 300 }}
					out:fade={{ duration: 300 }}
					class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
				>
					{#each showFav ? cities.locations.filter((loc) => loc.isFavorite) : cities.locations as location (location.name)}
						<WeatherTile
							city={location.name}
							temperature={location.temperature}
							isFav={location.isFavorite}
							descr={location.description}
							isPreview={false}
							onDelete={deleteCity}
							onFav={toggleCityFav}
						/>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</div>
