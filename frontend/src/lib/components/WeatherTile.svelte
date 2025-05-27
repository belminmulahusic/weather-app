<script lang="ts">
	export let city: string;
	export let temperature: string;
	export let isFav: boolean;
	export let descr: string;

	function toggleFav() {
		isFav = !isFav;
	}

	const iconMap: Record<string, string> = {
		sunny: './icons/sunny.png',
		cloudy: './icons/cloudy.png',
		rainy: './icons/rainy.png',

		sunny_cloudy: './icons/sunny_cloudy.png',
		snowing: './icons/snowing.png'
	};

	$: description_src = iconMap[descr];
</script>

<div
	class="col-span-1 h-[120px] w-full min-w-[250px] transform rounded-lg bg-[#81a4cd] p-1 text-black
         shadow-md transition-transform duration-300 ease-in-out hover:scale-105"
>
	<div class="relative h-full w-full">
		<div class="absolute top-2 right-24 left-2 truncate text-2xl font-bold text-white">{city}</div>
		<div class="absolute bottom-2 left-2 text-xl font-bold text-white">{temperature} °C</div>

		<span
			role="button"
			tabindex="0"
			on:click={toggleFav}
			on:keypress={(e) => e.key === 'Enter' && toggleFav()}
			class="absolute top-2 right-2 cursor-pointer rounded bg-transparent text-2xl transition-colors
             duration-400 ease-in-out select-none hover:scale-110"
			class:text-red-400={isFav}
			class:text-white={!isFav}
		>
			♥
		</span>

		<span
			role="button"
			tabindex="0"
			class="absolute top-2 right-8 cursor-pointer rounded bg-transparent py-1 pr-1
         text-xl text-white transition-colors duration-400
         ease-in-out select-none hover:scale-110 hover:text-red-400"
		>
			✖
		</span>

		<img
			src={description_src}
			alt={descr + ' icon'}
			class="absolute right-2 bottom-2 h-12 w-12"
			draggable="false"
		/>
	</div>
</div>
