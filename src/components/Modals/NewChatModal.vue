<script setup>
import DefaultModal from "@/components/Modals/DefaultModal.vue";
import {mutations} from "@/store/messages";

const handleNewChat = () => {
	mutations.clearScenario();
	mutations.clearMessages();
	emit('closeNewChatModal');
}

const props = defineProps({
	show: Boolean,
})

const emit = defineEmits(
	{
		closeNewChatModal: null
	}
)
</script>

<template>
	<DefaultModal
		width="30vw"
		height="190px"
		:show="props.show"
		@close-modal="emit('closeNewChatModal')"
	>
		<template #title>
			是否开启新对话？
		</template>
		<template #content>
			<div class="new-chat-modal-content">
				<p>开启新对话将会清空当前对话的所有内容。你将无法再次查看之前的对话。</p>
				<div>
					<button
						class="affirmative-button"
						@click="handleNewChat"
					>
						确定
					</button>
					<button
						class="negative-button"
						@click="emit('closeNewChatModal')"
					>
						取消
					</button>
				</div>
			</div>
		</template>
	</DefaultModal>
</template>

<style scoped>
.new-chat-modal-content{
	display: flex;
	box-sizing: border-box;
	flex-direction: column;
	justify-content: space-between;
	height: 100%;
	padding-bottom: 2rem;

	p{
		font-size: 1.4rem;
		line-height: 1.5;
		color: var(--color-text);
		font-weight: 400;
		padding: 0 1rem 1rem 0;
		margin-block-start: 0;
	}

	div{
		display: flex;
		flex-direction: row;
		justify-content: flex-end;
		gap: 1rem;
	}

	.affirmative-button{
		background-color: var(--color-nju);
		padding: 6px 20px;
		border-radius: 20px;
		cursor: pointer;
		transition: all 0.3s ease-in-out;
		border: none;
		color: var(--color-text);
		font-size: 1.4rem;
		font-weight: 800;
	}

	.affirmative-button:hover{
		background-color: var(--color-nju-lighter);
	}

	.negative-button{
		background-color: var(--color-background-secondary);
		padding: 6px 20px;
		border-radius: 20px;
		cursor: pointer;
		transition: all 0.3s ease-in-out;
		border: none;
		color: var(--color-text);
		font-size: 1.4rem;
		font-weight: 800;
	}

	.negative-button:hover{
		background-color: var(--color-background-lighter);
	}
}
</style>