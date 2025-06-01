<script lang="ts">
	import { fade } from 'svelte/transition';
	/**
	 * Name der Stadt, die angezeigt wird
	 */
	export let city: string;

	/**
	 * Temperatur der Stadt in Grad Celsius
	 */
	export let temperature: number;

	/**
	 * Gibt an, ob die Stadt ein Favorit ist
	 */
	export let isFav: boolean;

	/**
	 * Beschreibung des aktuellen Wetters, z. B. "sunny", "cloudy", etc.
	 */
	export let descr: string;

	/**
	 * Gibt an, ob die Komponente nur als Vorschau dient (z. B. in der Suche)
	 * Verhindert Anzeige der Buttons für Löschen/Favorit
	 */

	export let isPreview: boolean;

	/**
	 * Callback-Funktion zum Entfernen der Stadt (z. B. aus Favoritenliste)
	 */

	export let onDelete: (name: string) => void;

	/**
	 * Callback-Funktion zum Hinzufügen oder Entfernen aus den Favoriten
	 */
	export let onFav: (name: string) => void;

	/**
	 * Mapping zwischen Wetterbeschreibung und dem dazugehörigen Icon-Pfad
	 */
	const iconMap: Record<string, string> = {
		sunny: './icons/sunny.png',
		cloudy: './icons/cloudy.png',
		rainy: './icons/rainy.png',
		sunny_cloudy: './icons/sunny_cloudy.png',
		snowing: './icons/snowing.png',
		thunder: './icons/thunder.png',
		thunder_rain: './icons/thunder_rain.png'
	};

	/**
	 * Dynamisch berechneter Pfad zum Icon basierend auf der Wetterbeschreibung
	 */
	$: description_src = iconMap[descr];
</script>

<div
	out:fade={{ duration: 300 }}
	in:fade={{ duration: 300 }}
	class="col-span-1 h-[120px] w-full min-w-[250px] transform rounded-lg bg-[#81a4cd] p-1 text-black
         shadow-md transition-transform duration-300 ease-in-out hover:scale-103"
>
	<div class="relative h-full w-full">
		<div class="absolute top-2 right-24 left-2 truncate text-2xl font-bold text-white">{city}</div>
		<div class="absolute bottom-2 left-2 text-2xl font-bold text-white">
			{temperature.toFixed(1)} °C
		</div>
		{#if !isPreview}
			<button
				on:click={() => onFav(city)}
				class="absolute top-2 right-2 h-6 w-6 cursor-pointer border-none bg-transparent p-0 transition-transform duration-300 ease-in-out select-none hover:scale-110"
			>
				<img
					src="./icons/white_heart.png"
					alt=""
					class="absolute top-0 left-0 h-full w-full transition-opacity duration-300"
					style="opacity: {isFav ? 0 : 1}"
					draggable="false"
				/>
				<img
					src="./icons/heart.png"
					alt=""
					class="absolute top-0 left-0 h-full w-full transition-opacity duration-300"
					style="opacity: {isFav ? 1 : 0}"
					draggable="false"
				/>
			</button>

			<button
				on:click={() => onDelete(city)}
				class="absolute top-2 right-9 h-6 w-6 cursor-pointer border-none bg-transparent p-0 transition-transform duration-300 ease-in-out select-none hover:scale-110"
			>
				<img
					src="./icons/delete.png"
					alt="Stadt entfernen"
					class="h-full w-full"
					draggable="false"
				/>
			</button>
		{/if}
		<img
			src={description_src}
			alt={descr + ' icon'}
			class="absolute right-2 bottom-2 h-16 w-16"
			draggable="false"
		/>
	</div>
</div>
