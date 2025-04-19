import {reactive} from "vue";
import router from "@/router";


const _mode = reactive({
    type: window.localStorage.getItem('mode') || 'RAG',
})

export const mode = {
    setMode(type) {
        _mode.type = type;
        window.localStorage.setItem('mode', type);

        const gotoMainPage = () => {
            // 使用 router 对象进行跳转
            router.push('/').then(r => {
                // 跳转成功后，执行其他操作
                console.log('跳转成功');
            });
        }

        console.log(window.location.pathname);

        if (type === 'Prompt') {
            // 如果在 /dataset 路径下，跳转到 /
            if (window.location.pathname === '/datasets') {
                gotoMainPage();
            }
        }

        // 如果在任务详情页（需要正则匹配 task/[0-9]+），跳转到 /
        if (router.currentRoute.value.name === 'TaskDetailsView') {
            gotoMainPage();
        }
    },
    getMode() {
        return _mode.type;
    },
    getModeRef() {
        return _mode;
    },
}