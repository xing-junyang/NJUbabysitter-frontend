<script setup>
import {toast} from "@/store/toast";

const props = defineProps({
	text: {
		type: String,
		required: true
	}
});

let copyToClipboard = (text) => {
	console.log('Copy text', text);
	if (navigator.clipboard) {
		// Use the modern Clipboard API
		copyToClipboard = (text) => {
			navigator.clipboard.writeText(text)
				.then(() => {
					console.log('Text copied to clipboard')
					toast.showToast('成功复制到剪贴板', 'success');
				})
				.catch((err) => {
					console.error('Failed to copy text: ', err)
					toast.showToast('复制到剪贴板失败', 'info');
				});
		}
	} else {
		// Fallback for older browsers
		copyToClipboard = (text) => {
			const textarea = document.createElement('textarea');
			textarea.value = text;
			document.body.appendChild(textarea);
			textarea.select();
			try {
				document.execCommand('copy');
				console.log('Text copied to clipboard');
				toast.showToast('成功复制到剪贴板', 'success');
			} catch (err) {
				console.error('Failed to copy text: ', err);
				toast.showToast('复制到剪贴板失败', 'info');
			}
			document.body.removeChild(textarea);
		}
	}
	copyToClipboard(text);
};
</script>

<template>
	<span @click="copyToClipboard(props.text)">
		<i class="fa-solid fa-copy"></i>
		复制
	</span>
</template>

<style scoped>
span {
	cursor: pointer;
	color: var(--color-nju-lighter);
	font-size: 1.4rem;
}
</style>