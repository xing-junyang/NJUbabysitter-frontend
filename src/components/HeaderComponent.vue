<script setup>

</script>

<template>
	<div class="header-container">
		<div class="header-title">
			大模型应用评估平台
		</div>
		<div class="header-menu">
			<div
				class="header-menu-button"
			>
				<span>新对话</span>
			</div>
		</div>
	</div>
</template>

<style scoped>
.header-container {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0 20px;
	height: 60px;
	background-color: var(--color-background);
	color: var(--color-text);
	position: relative;
	z-index: 1000;
}

.header-title {
	font-size: 2rem;
	font-weight: 600;
}

.header-menu {
	display: flex;
	justify-content: end;
	align-items: center;
	flex: 1;
}

.header-menu-button {
	padding: 8px 20px;
	border-radius: 20px;
	background-color: var(--color-text);
	color: var(--color-background);
	cursor: pointer;

	transition: all 0.3s ease-in-out;

	span{
		font-size: 1.6rem;
		font-weight: 800;
	}
}

.header-menu-button:hover {
	background-color: var(--color-text-secondary);
}

.header-menu-button.disabled {
	background-color: var(--color-text-secondary);
	cursor: not-allowed;
}
</style>