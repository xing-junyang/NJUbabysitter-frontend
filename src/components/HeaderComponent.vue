<script setup>

import {mode} from "@/store/mode";
</script>

<template>
	<div class="header-container">
		<router-link
			to="/"
			class="header-title"
		>
			大模型应用评估平台
		</router-link>
		<div class="header-menu">
			<div class="header-navigate">
				<router-link
					to="/tasks"
					class="header-navigate-item"
				>
					<span>任务</span>
				</router-link>
				<router-link
					v-if="mode.getMode() === 'RAG'"
					to="/datasets"
					class="header-navigate-item"
				>
					<span>数据集</span>
				</router-link>
			</div>
			<div class="header-toggle-mode-button">
				<div
					class="header-menu-button-left"
					:class="mode.getMode() === 'RAG' ? '' : 'inactive'"
					@click="mode.setMode('RAG')"
				>
					<span>RAG</span>
				</div>
				<div
					class="header-menu-button-right"
					:class="mode.getMode() === 'RAG' ? 'inactive' : ''"
					@click="mode.setMode('Prompt')"
				>
					<span>Prompt</span>
				</div>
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
	float: left;
	width: 100%;
}

.header-title {
	font-size: 2rem;
	font-weight: 600;
	text-decoration: none;
	color: var(--color-text);
}

.header-menu {
	display: flex;
	justify-content: end;
	align-items: center;
	flex: 1;
}

.header-navigate {
	display: flex;
	justify-content: end;
	align-items: center;
	flex: 1;

	padding: 0 20px;
}

.header-navigate-item {
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 0 20px;
	height: 100%;
	text-decoration: none;
	color: var(--color-text);
	font-size: 1.6rem;
	font-weight: 600;
}

.header-menu-button {
	padding: 8px 20px;
	border-radius: 20px;
	background-color: var(--color-text);
	color: var(--color-background);
	cursor: pointer;

	transition: all 0.3s ease-in-out;
}

.header-menu-button span{
	font-size: 1.6rem;
	font-weight: 800;
}

.header-menu-button:hover {
	background-color: var(--color-text-secondary);
}

.header-menu-button.disabled {
	background-color: var(--color-text-secondary);
	cursor: not-allowed;
}

.header-toggle-mode-button{
	display: flex;
	flex-direction: row;
}

.header-menu-button-left {
	padding: 8px 20px;
	border-radius: 20px;
	border-top-right-radius: 0;
	border-bottom-right-radius: 0;
	background-color: var(--color-text);
	border: 1px solid var(--color-text);
	border-right: none;
	color: var(--color-background);
	cursor: pointer;

	transition: all 0.3s ease-in-out;
}

.header-menu-button-right {
	padding: 8px 20px;
	border-radius: 20px;
	border-top-left-radius: 0;
	border-bottom-left-radius: 0;
	background-color: var(--color-text);
	border: 1px solid var(--color-text);
	border-left: none;
	color: var(--color-background);
	cursor: pointer;

	transition: all 0.3s ease-in-out;
}

.header-menu-button-left.inactive, .header-menu-button-right.inactive{
	background-color: var(--color-background);
	color: var(--color-text);
}

.header-menu-button-right.inactive{

}

.header-menu-button-left.inactive{
	border-right: none;
}

.header-menu-button-left, .header-menu-button-right span{
	font-size: 1.6rem;
	font-weight: 800;
}
</style>