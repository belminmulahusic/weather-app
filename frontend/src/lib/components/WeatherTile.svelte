<script lang="ts">
	export let city: string;
	export let temperature: string;
	export let isFav: boolean;

	function toggleFav() {
		isFav = !isFav;
	}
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
	</div>
</div>
