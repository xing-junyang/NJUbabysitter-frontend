<template>
	<div class="root-app">
		<HeaderComponent />
		<div class="main-container">
			<router-view />
		</div>
	</div>
</template>

<script>

import HeaderComponent from "@/components/HeaderComponent.vue";

export default {
	name: 'App',
	components: {HeaderComponent},
}
</script>

<style>
#app {
	font-family: -apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif;
	-webkit-font-smoothing: antialiased;
	-moz-osx-font-smoothing: grayscale;
	text-align: center;
	color: #2c3e50;
	margin-top: 60px;
}

html {
	font-size: 62.5%;
}

.root-app {
	position: fixed;
	float: left;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
}


:root{
	--color-text: #ffffff;
	--color-text-secondary: #b3b3b3;
	--color-text-lighter: #888888;
	--color-background: #282828;
	--color-background-secondary: #3a3a3a;
	--color-background-lighter: #555555;
	--color-border: #8f8f8f;
	--color-border-hover: #dadada;
	--color-border-hover-shadow: rgba(113, 82, 141, 0.6);
	--color-border-hover-shadow-dark: rgba(132, 105, 155, 0.21);
	--color-nju: #622dc9;
	--color-nju-lighter: #9661ff;
	--color-nju-light: #b393ff;
}

:root.light {
	--color-text: #000000;
	--color-text-secondary: #333333;
	--color-text-lighter: #888888;
	--color-background: #f0f0f0;
	--color-background-secondary: #c0c0c0;
	--color-border: #707070;
	--color-border-hover: #252525;
	--color-border-hover-shadow: rgba(200, 145, 245, 0.6);
}

.main-container{
	width: 100%;
	height: 100%;
}

</style>
