<script lang="ts">
	import WeatherTile from './WeatherTile.svelte';

	let newCity: string;
	let showResult: boolean = false;
	let resultCity: WeatherLocation;

	type WeatherLocation = {
		city: string;
		temperature: number;
		isFav: boolean;
		descr: string;
	};

	export let cancelSearch: () => void;
	export let updateAdd: () => void;

	function searchCity() {
		handleSearch(newCity);
		showResult = true;
	}

	function resetSearch() {
		showResult = false;
		newCity = '';
	}

	async function addCity() {
		try {
			const token = localStorage.getItem('pb_token');
			if (!token) {
				throw new Error('Kein pb_token im localStorage gefunden');
			}

			await fetch('http://localhost:3001/add', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ token, name: resultCity.city })
			});
			resetSearch();
			cancelSearch();
		} catch (error) {
			console.error('Fehler beim Hinzufügen der Stadt:', error);
		}
	}

	async function handleSearch(name: string) {
		try {
			const token = localStorage.getItem('pb_token');
			if (!token) {
				throw new Error('Kein pb_token im localStorage gefunden');
			}

			const response = await fetch('http://localhost:3001/search', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ token, city: name })
			});

			if (!response.ok) {
				throw new Error(`Server error: ${response.status}`);
			}
			console.log(response);
			const result = await response.json();
			resultCity = result;
		} catch (error) {
			console.error('Fehler beim Laden der Liste:', error);
		}
	}
</script>

<div
	class="bg-opacity-50 fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#133c55]"
>
	<img src="/logo.png" alt="App Logo" class="mb-6 h-auto w-100" />

	<div class="w-full max-w-md space-y-4 rounded-xl bg-[#386fa4] p-6 text-white shadow-2xl">
		<h2 class="text-xl font-bold">Add New City</h2>

		{#if !showResult}
			<input
				type="text"
				placeholder="Enter city name..."
				bind:value={newCity}
				class="w-full rounded-lg border px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				on:keydown={(e) => {
					if (e.key === 'Enter') searchCity();
				}}
			/>

			<div class="flex justify-end gap-4">
				<button
					on:click={cancelSearch}
					class="rounded-lg bg-gray-300 px-4 py-2 text-black hover:bg-gray-400"
				>
					Cancel
				</button>

				<button
					on:click={searchCity}
					class="rounded-lg bg-[#00E558FF] px-4 py-2 text-white hover:bg-blue-600"
				>
					Search
				</button>
			</div>
		{:else}
			<div class="mt-4">
				<WeatherTile
					city={resultCity.city}
					temperature={resultCity.temperature}
					isFav={resultCity.isFav}
					descr={resultCity.descr}
					onDelete={() => {}}
					onFav={() => {}}
				/>
			</div>

			<div class="mt-4 flex justify-end gap-4">
				<button
					on:click={resetSearch}
					class="rounded-lg bg-gray-300 px-4 py-2 text-black hover:bg-gray-400"
				>
					Back
				</button>

				<button
					on:click={() => {
						addCity();
						updateAdd();
					}}
					class="rounded-lg bg-green-500 px-4 py-2 text-white hover:bg-green-600"
				>
					Add
				</button>
			</div>
		{/if}
	</div>
</div>
