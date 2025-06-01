<script lang="ts">
	/**
	 * Importiert die `fade`-Transition von Svelte für animiertes Ein-/Ausblenden
	 */
	import { fade } from 'svelte/transition';
	import WeatherTile from './WeatherTile.svelte';

	/**
	 * Aktuell eingegebener Stadtname im Suchfeld
	 */
	let newCity: string;

	/**
	 * Gibt an, ob Suchergebnisse angezeigt werden sollen
	 */
	let showResult: boolean = false;

	/**
	 * Objekt zur Darstellung einer gefundenen Stadt mit Wetterdaten
	 */
	let resultCity = { name: '', temperature: 0, description: '' };

	/**
	 * Liste der Suchergebnisse, jeweils mit Label, Name und ID
	 */
	let resultList: { label: string; name: string; id: number }[] = [];

	/**
	 * Gibt an, ob eine Suche aktuell läuft
	 */
	let isSearch: boolean = false;

	/**
	 * ID der vom Nutzer ausgewählten Stadt
	 */
	let selectedCityId: number;

	/**
	 * Wird true, wenn die Suche keine Ergebnisse liefert
	 */
	let noCityFound: boolean = false;

	/**
	 * Funktion zum Abbrechen der Suche (vom Parent übergeben)
	 */
	export let cancelSearch: () => void;

	/**
	 * Funktion zur Aktualisierung der Städte-Liste nach dem Hinzufügen (vom Parent übergeben)
	 */
	export let updateList: () => void;

	/**
	 * Führt die Suche nach Städten basierend auf dem eingegebenen Namen aus
	 */
	function searchCity() {
		handleSearch(newCity);
		isSearch = true;
		showResult = true;
	}

	/**
	 * Setzt den Suchstatus und die Eingaben zurück
	 */
	function resetSearch() {
		resultList = [];
		showResult = false;
		newCity = '';
		noCityFound = false;
	}

	/**
	 * Sendet eine Anfrage zum Hinzufügen der ausgewählten Stadt
	 * und aktualisiert anschließend die Ansicht
	 */
	async function addCity(id: number) {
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
				body: JSON.stringify({ token, id })
			});
			updateList();
			resetSearch();
			cancelSearch();
		} catch (error) {
			console.error('Fehler beim Hinzufügen der Stadt:', error);
		}
	}

	/**
	 * Sucht Städte, die zum eingegebenen Namen passen, über die API
	 */
	async function handleSearch(name: string) {
		try {
			const token = localStorage.getItem('pb_token');
			if (!token) {
				throw new Error('Kein pb_token im localStorage gefunden');
			}

			const response = await fetch(
				'http://localhost:3001/api/search?query=' + encodeURIComponent(name),
				{
					method: 'GET',
					headers: {
						'Content-Type': 'application/json'
					}
				}
			);

			if (!response.ok) {
				throw new Error(`Server error: ${response.status}`);
			}
			resultList = await response.json();
			if (resultList.length <= 0) noCityFound = true;
		} catch (error) {
			console.error('Fehler beim Laden der Liste:', error);
		}
	}

	/**
	 * Lädt Wetterdaten für eine bestimmte Stadt-ID von der API
	 * und zeigt die Ergebnisse als Vorschau an
	 */
	async function getCity(id: number) {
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
				body: JSON.stringify({ id })
			});

			if (!response.ok) {
				throw new Error(`Server error: ${response.status}`);
			}
			isSearch = false;
			const result = await response.json();
			resultCity = result;
		} catch (error) {
			console.error('Fehler beim Laden der Liste:', error);
		}
	}
</script>

<div
	out:fade={{ duration: 300 }}
	in:fade={{ duration: 300 }}
	class="bg-opacity-50 fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#133c55]"
>
	<img src="/logo.png" alt="App Logo" class="mb-6 h-auto w-100" />

	<div
		out:fade={{ duration: 300 }}
		class="w-full max-w-md space-y-4 rounded-xl bg-[#386fa4] p-6 text-white shadow-2xl"
	>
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
					class="rounded-lg bg-gray-400 px-4 py-2 font-bold text-white hover:bg-gray-500"
				>
					Cancel
				</button>

				<button
					on:click={searchCity}
					class="rounded-lg bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-600"
				>
					Search
				</button>
			</div>
		{:else}
			{#if isSearch}
				{#if noCityFound}
					<p
						in:fade={{ duration: 300, delay: 300 }}
						class="rounded bg-red-200 p-3 text-center text-red-800 shadow"
					>
						No results found. Please check the entered city name.
					</p>
				{:else}
					{#each resultList as result (result.id)}
						<button
							type="button"
							class="mb-2 w-full rounded bg-blue-200 px-4 py-2 text-left text-black shadow hover:bg-blue-300"
							class:selected={() => {}}
							on:click={() => {
								selectedCityId = result.id;
								getCity(result.id);
							}}
						>
							{result.label}
						</button>
					{/each}
				{/if}
			{:else}
				<div class="mt-4">
					<WeatherTile
						city={resultCity.name}
						temperature={resultCity.temperature}
						isFav={false}
						descr={resultCity.description}
						isPreview={true}
						onDelete={() => {}}
						onFav={() => {}}
					/>
				</div>
			{/if}
			<div class="mt-4 flex justify-end gap-4">
				<button
					on:click={resetSearch}
					class="rounded-lg bg-gray-300 px-4 py-2 text-black hover:bg-gray-400"
				>
					Back
				</button>

				{#if !isSearch}
					<button
						on:click={() => {
							addCity(selectedCityId);
						}}
						class="rounded-lg bg-green-500 px-4 py-2 text-white hover:bg-green-600"
					>
						Add
					</button>
				{/if}
			</div>
		{/if}
	</div>
</div>
