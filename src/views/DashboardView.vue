<template>
	<div class="hero-container">

		<section class="hero-section">
			<div class="hero-content">
				<h1 class="hero-title">
					<span class="gradient-text">智能评估平台</span>
					<br>提升您的AI应用效能
				</h1>
				<p class="hero-subtitle">专业的RAG应用与Prompt评估工具，让您的AI开发更加智能、高效</p>
				<div class="hero-buttons">
					<a href="/tasks" class="primary-button">
						<i class="fas fa-rocket"></i> 开始使用
					</a>
					<a href="/demo" class="secondary-button">
						<i class="fas fa-play-circle"></i> 查看演示
					</a>
				</div>
			</div>
			<div class="hero-visual">
				<div class="floating-chart">
					<div class="chart-container">
						<div class="chart-line"></div>
						<div class="chart-point p1"></div>
						<div class="chart-point p2"></div>
						<div class="chart-point p3"></div>
						<div class="chart-point p4"></div>
						<div class="chart-label">性能提升趋势</div>
					</div>
				</div>
				<div class="floating-card card-rag">
					<div class="card-icon"><i class="fas fa-database"></i></div>
					<div class="card-title">RAG评估</div>
				</div>
				<div class="floating-card card-prompt">
					<div class="card-icon"><i class="fas fa-magic"></i></div>
					<div class="card-title">Prompt评估</div>
				</div>
			</div>
		</section>

		<section id="features" class="features-section">
			<h2 class="section-title">平台优势</h2>
			<div class="features-grid">
				<div class="feature-card">
					<div class="feature-icon"><i class="fas fa-tachometer-alt"></i></div>
					<h3>全面评估</h3>
					<p>提供多维度、多指标的评估体系，精确衡量AI应用性能</p>
				</div>
				<div class="feature-card">
					<div class="feature-icon"><i class="fas fa-chart-bar"></i></div>
					<h3>直观可视化</h3>
					<p>动态图表实时展示优化效果，清晰掌握每轮评估进展</p>
				</div>
				<div class="feature-card">
					<div class="feature-icon"><i class="fas fa-sliders-h"></i></div>
					<h3>灵活定制</h3>
					<p>支持自定义评估指标，满足不同场景的专业需求</p>
				</div>
				<div class="feature-card">
					<div class="feature-icon"><i class="fas fa-sync-alt"></i></div>
					<h3>迭代优化</h3>
					<p>多轮评估支持，帮助您逐步提升AI应用质量</p>
				</div>
			</div>
		</section>

		<section id="rag-eval" class="eval-section rag-section">
			<div class="eval-section-container">
				<div class="section-content">
					<h2 class="section-title">RAG应用评估</h2>
					<div class="feature-list">
						<div class="feature-item">
							<i class="fas fa-tasks"></i>
							<div>
								<h3>任务管理</h3>
								<p>便捷的RAG评估任务增删改查，轻松管理多轮评估流程</p>
							</div>
						</div>
						<div class="feature-item">
							<i class="fas fa-upload"></i>
							<div>
								<h3>数据集上传</h3>
								<p>支持上传自定义测试数据集，全面评估RAG应用性能</p>
							</div>
						</div>
						<div class="feature-item">
							<i class="fas fa-chart-line"></i>
							<div>
								<h3>趋势分析</h3>
								<p>动态图表展示多轮优化的指标变化，直观把握进步方向</p>
							</div>
						</div>
					</div>
					<a @click="startRagEval" class="learn-more-button">
						开始 RAG 评估 <i class="fas fa-arrow-right"></i>
					</a>
				</div>
				<div class="section-visual">
					<div class="dashboard-preview rag-dashboard">
						<div class="metric-card">
							<div class="metric-header">
								<span>准确率</span>
								<span class="metric-value">89.6%</span>
							</div>
							<div class="metric-chart"></div>
						</div>
						<div class="metric-card">
							<div class="metric-header">
								<span>相关度</span>
								<span class="metric-value">92.3%</span>
							</div>
							<div class="metric-chart"></div>
						</div>
					</div>
				</div>
			</div>
		</section>

		<section id="prompt-eval" class="eval-section prompt-section">
			<div class="eval-section-container">
				<div class="section-visual">
					<div class="dashboard-preview prompt-dashboard">
						<div class="prompt-card">
							<div class="prompt-header">Prompt优化</div>
							<div class="prompt-iterations">
								<div class="iteration active">初始版本</div>
								<div class="iteration">优化 #1</div>
								<div class="iteration">优化 #2</div>
							</div>
							<div class="prompt-metrics">
								<div class="prompt-metric">
									<span>流畅度</span>
									<div class="progress-bar">
										<div class="progress" style="width: 75%"></div>
									</div>
								</div>
								<div class="prompt-metric">
									<span>准确性</span>
									<div class="progress-bar">
										<div class="progress" style="width: 82%"></div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
				<div class="section-content">
					<h2 class="section-title">Prompt评估</h2>
					<div class="feature-list">
						<div class="feature-item">
							<i class="fas fa-tasks"></i>
							<div>
								<h3>全流程管理</h3>
								<p>完整支持Prompt任务的增删改查，包含多轮评估与优化</p>
							</div>
						</div>
						<div class="feature-item">
							<i class="fas fa-cogs"></i>
							<div>
								<h3>多指标选择</h3>
								<p>针对不同类型Prompt提供多种评估指标，精准评价效果</p>
							</div>
						</div>
						<div class="feature-item">
							<i class="fas fa-edit"></i>
							<div>
								<h3>自定义指标</h3>
								<p>支持用户自定义评估标准，满足个性化需求</p>
							</div>
						</div>
						<div class="feature-item">
							<i class="fas fa-sync"></i>
							<div>
								<h3>迭代优化</h3>
								<p>支持手动优化Prompt并进行下一轮评估，持续提升质量</p>
							</div>
						</div>
					</div>
					<a @click="startPromptEval" class="learn-more-button">
						开始 Prompt 评估 <i class="fas fa-arrow-right"></i>
					</a>
				</div>
			</div>
		</section>

		<section class="cta-section">
			<h2>准备好提升您的AI应用了吗？</h2>
			<p>立即开始使用我们的专业评估工具，让您的RAG应用和Prompt表现更出色</p>
			<div class="cta-buttons">
				<a href="/tasks" class="primary-button">
					<i class="fas fa-rocket"></i> 开始使用
				</a>
				<a href="mailto:xingjunyang@smail.nju.edu.cn" class="secondary-button">
					<i class="fas fa-envelope"></i> 联系我们
				</a>
			</div>
		</section>

		<footer class="main-footer">
			<div class="footer-content">
				<div class="footer-section">
					<h3>NJU LAW BABYSITTER</h3>
					<p>专业的 RAG 应用与 Prompt 评估平台</p>
					<p>2025 &copy; NJU Law Babe</p>
				</div>
				<div class="footer-section">
					<h3>快速链接</h3>
					<ul>
						<li><a href="/dashboard">控制台</a></li>
						<li><a href="/rag-evaluation">RAG评估</a></li>
						<li><a href="/prompt-evaluation">Prompt评估</a></li>
						<li><a href="/docs">文档</a></li>
					</ul>
				</div>
				<div class="footer-section">
					<h3>联系我们</h3>
					<ul>
						<li><i class="fas fa-envelope"></i> xingjunyang@smail.nju.edu.cn</li>
						<li><i class="fas fa-phone"></i> +86 123 4567 8910</li>
					</ul>
				</div>
				<div class="footer-section">
					<h3>关注我们</h3>
					<div class="social-icons">
						<a href="#"><i class="fab fa-github"></i></a>
						<a href="#"><i class="fab fa-twitter"></i></a>
						<a href="#"><i class="fab fa-linkedin"></i></a>
					</div>
				</div>
			</div>
		</footer>
	</div>
</template>

<script>
import {mode} from "@/store/mode";

export default {
	name: 'HeroPage',
	mounted() {
		// 初始化动画效果
		this.initAnimations();
	},
	methods: {
		initAnimations() {
			// 可以在这里添加JS动画逻辑
			// 例如：卡片浮动、图表动画等
			this.animateChartLine();
		},
		animateChartLine() {
			// 简单的图表线条动画示例
			const chartLine = document.querySelector('.chart-line');
			if (chartLine) {
				chartLine.classList.add('animate');
			}

			// 为图表点添加动画
			const points = document.querySelectorAll('.chart-point');
			points.forEach((point, index) => {
				setTimeout(() => {
					point.classList.add('animate');
				}, 300 * (index + 1));
			});
		},
		startRagEval(){
			mode.setMode('RAG');
			this.$router.push({path: '/tasks'});
		},
		startPromptEval(){
			mode.setMode('Prompt');
			this.$router.push({path: '/tasks'});
		}
	}
}
</script>

<style scoped>
.hero-container {
	width: 100%;
	min-height: 100vh;
	height: 100%;
	background-color: var(--color-background);
	overflow: scroll;
}

/* 英雄区域样式 */
.hero-section {
	display: flex;
	min-height: 60vh;
	height: calc(100% - 60px);
	padding: 0 4rem 4rem;
	max-width: 1200px;
	margin: 0 auto;
	position: relative;
	overflow: hidden;
}

.hero-content {
	display: flex;
	flex-direction: column;
	justify-content: start;
	max-width: 600px;
	width: fit-content;
	z-index: 2;
}

.hero-title {
	font-size: 4.8rem;
	line-height: 1.2;
	margin-top: 24vh;
	margin-bottom: 1.5rem;
	font-weight: 700;
	text-align: left;
}

.gradient-text {
	background: linear-gradient(90deg, var(--color-nju-light), var(--color-nju-lighter));
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
}

.hero-subtitle {
	font-size: 1.8rem;
	color: var(--color-text-secondary);
	margin-bottom: 2.5rem;
	max-width: 80%;
	font-style: italic;
}

.hero-buttons {
	display: flex;
	gap: 1.5rem;
}

.primary-button {
	background-color: var(--color-nju);
	color: var(--color-text);
	padding: 1.2rem 2.4rem;
	border-radius: 2rem;
	text-decoration: none;
	font-weight: 600;
	display: flex;
	align-items: center;
	gap: 0.5rem;
	transition: all 0.3s ease;
	border: none;
	cursor: pointer;
	font-size: 1.6rem;
}

.primary-button:hover {
	background-color: var(--color-nju-lighter);
	transform: translateY(-2px);
	box-shadow: 0 4px 12px var(--color-border-hover-shadow);
}

.secondary-button {
	background-color: rgba(255, 255, 255, 0.1);
	color: var(--color-text);
	padding: 1.2rem 2.4rem;
	border-radius: 2rem;
	text-decoration: none;
	font-weight: 600;
	display: flex;
	align-items: center;
	gap: 0.5rem;
	transition: all 0.3s ease;
	backdrop-filter: blur(5px);
	font-size: 1.6rem;
}

.secondary-button:hover {
	background-color: rgba(255, 255, 255, 0.15);
	transform: translateY(-2px);
}

.large {
	padding: 1rem 2.5rem;
	font-size: 1.1rem;
}

.hero-visual {
	position: relative;
	display: flex;
	justify-content: center;
	align-items: center;
	height: 700px;
	width: 500px;
	max-width: 500px;
}

/* 浮动卡片和图表 */
.floating-chart {
	position: absolute;
	top: 15%;
	right: 10%;
	width: 300px;
	height: 200px;
	background: rgba(58, 58, 58, 0.7);
	backdrop-filter: blur(10px);
	border-radius: 1rem;
	border: 1px solid rgba(255, 255, 255, 0.1);
	box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
	display: flex;
	align-items: center;
	justify-content: center;
	animation: float 6s ease-in-out infinite;
}

.chart-container {
	width: 80%;
	height: 70%;
	position: relative;
}

.chart-line {
	position: absolute;
	bottom: 20%;
	left: 0;
	width: 0;
	height: 3px;
	background: linear-gradient(90deg, var(--color-nju), var(--color-nju-lighter));
	animation: lineGrow 2s forwards;
}

.chart-line.animate {
	width: 100%;
	transition: width 2s cubic-bezier(0.215, 0.61, 0.355, 1);
}

.chart-point {
	position: absolute;
	width: 12px;
	height: 12px;
	background-color: var(--color-nju-lighter);
	border-radius: 50%;
	bottom: calc(20% - 4px);
	opacity: 0;
	transform: scale(0);
}

.chart-point.animate {
	opacity: 1;
	transform: scale(1);
	transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.p1 { left: 10%; bottom: calc(20% - 4px); }
.p2 { left: 35%; bottom: calc(40% - 4px); }
.p3 { left: 65%; bottom: calc(60% - 4px); }
.p4 { left: 90%; bottom: calc(75% - 4px); }

.chart-label {
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	text-align: center;
	color: var(--color-text-secondary);
	font-size: 1.3rem;
}

.floating-card {
	position: absolute;
	width: 180px;
	height: 120px;
	background: rgba(58, 58, 58, 0.7);
	backdrop-filter: blur(10px);
	border-radius: 1rem;
	border: 1px solid rgba(255, 255, 255, 0.1);
	box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 0.8rem;
	transition: all 0.3s ease;
}

.card-rag {
	top: 55%;
	right: 15%;
	animation: float 5s ease-in-out infinite;
	animation-delay: 1s;
}

.card-prompt {
	top: 40%;
	right: 40%;
	animation: float 7s ease-in-out infinite;
	animation-delay: 0.5s;
}

.card-icon {
	font-size: 2rem;
	color: var(--color-nju-lighter);
}

.card-title {
	font-weight: 600;
	font-size: 1.3rem;
	color: var(--color-text);
}

/* 功能特点部分 */
.features-section {
	padding: 6rem 4rem;
	text-align: center;
	max-width: 1200px;
	margin: 0 auto;
	background-color: var(--color-background);
}

.section-title {
	font-size: 2.5rem;
	margin-bottom: 3rem;
	background: linear-gradient(90deg, var(--color-nju-light), var(--color-nju-lighter));
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
	display: inline-block;
}

.features-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
	gap: 2rem;
}

.feature-card {
	background-color: var(--color-background-secondary);
	border-radius: 1rem;
	padding: 2rem;
	text-align: center;
	transition: all 0.3s ease;
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.feature-card:hover {
	transform: translateY(-10px);
	box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
	border-color: rgba(255, 255, 255, 0.1);
}

.feature-icon {
	font-size: 2.5rem;
	color: var(--color-nju-lighter);
	margin-bottom: 1.5rem;
}

.feature-card h3 {
	font-size: 1.8rem;
	margin-bottom: 1rem;
	color: var(--color-text);
}

.feature-card p {
	color: var(--color-text-secondary);
	font-size: 1.4rem;
}

/* 评估部分 */
.eval-section {
	display: flex;
	padding: 6rem 4rem;
	position: relative;
	overflow: hidden;
}

.eval-section-container{
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: center;
	max-width: 1200px;
	margin: 0 auto;
	gap: 20rem;
}

.rag-section {
	background-color: var(--color-background-secondary);
}

.prompt-section {
	background-color: var(--color-background);
}

.section-content {
	flex: 1;
	max-width: 600px;
}

.section-visual {
	flex: 1;
	display: flex;
	justify-content: center;
	align-items: center;
}

.feature-list {
	margin-top: 2rem;
}

.feature-item {
	display: flex;
	gap: 1.5rem;
	margin-bottom: 2rem;
	align-items: flex-start;
}

.feature-item i {
	font-size: 1.5rem;
	color: var(--color-nju-lighter);
	margin-top: 0.25rem;
}

.feature-item h3 {
	font-size: 1.8rem;
	margin-bottom: 0.5rem;
	color: var(--color-text);
	margin-block-start: 0;
	text-align: start;
}

.feature-item p {
	color: var(--color-text-secondary);
	font-size: 1.4rem;
}

.learn-more-button {
	display: inline-flex;
	align-items: center;
	gap: 0.5rem;
	color: var(--color-nju-lighter);
	text-decoration: none;
	font-weight: 600;
	margin-top: 2rem;
	transition: all 0.3s ease;
	font-size: 2rem;
	cursor: pointer;
}

.learn-more-button:hover {
	color: var(--color-nju-light);
	gap: 0.8rem;
}

/* 仪表盘预览 */
.dashboard-preview {
	width: 450px;
	height: 300px;
	background: rgba(40, 40, 40, 0.8);
	border-radius: 1rem;
	border: 1px solid rgba(255, 255, 255, 0.1);
	box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
	padding: 1.5rem;
	display: flex;
	flex-direction: column;
	gap: 1rem;
	transform: perspective(800px) rotateY(-10deg);
	transition: all 0.5s ease;
}

.dashboard-preview:hover {
	transform: perspective(800px) rotateY(-5deg) translateY(-10px);
	box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
}

.rag-dashboard {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 1rem;
}

.metric-card {
	background-color: var(--color-background-lighter);
	border-radius: 0.8rem;
	padding: 1rem;
	height: 100%;
}

.metric-header {
	display: flex;
	justify-content: space-between;
	margin-bottom: 1rem;
	font-size: 0.9rem;
	color: var(--color-text-secondary);
}

.metric-value {
	font-weight: 700;
	color: var(--color-nju-light);
}

.metric-chart {
	height: 150px;
	background: linear-gradient(0deg, rgba(150, 97, 255, 0.1) 0%, rgba(150, 97, 255, 0) 100%);
	border-radius: 0.5rem;
	position: relative;
}

.metric-chart::before {
	content: '';
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	height: 2px;
	background: var(--color-nju-lighter);
	border-radius: 1px;
}

.prompt-dashboard {
	padding: 1.5rem;
}

.prompt-card {
	background-color: var(--color-background-lighter);
	border-radius: 0.8rem;
	padding: 1.5rem;
	height: 100%;
	display: flex;
	flex-direction: column;
	gap: 1.2rem;
}

.prompt-header {
	font-size: 1.2rem;
	font-weight: 600;
	color: var(--color-text);
}

.prompt-iterations {
	display: flex;
	gap: 1rem;
}

.iteration {
	padding: 0.5rem 1rem;
	background-color: var(--color-background);
	border-radius: 2rem;
	font-size: 0.9rem;
	color: var(--color-text-secondary);
	cursor: pointer;
	transition: all 0.3s ease;
}

.iteration.active {
	background-color: var(--color-nju);
	color: var(--color-text);
}

.prompt-metrics {
	margin-top: 1rem;
}

.prompt-metric {
	margin-bottom: 1rem;
}

.prompt-metric span {
	display: block;
	margin-bottom: 0.5rem;
	font-size: 0.9rem;
	color: var(--color-text-secondary);
}

.progress-bar {
	height: 8px;
	background-color: var(--color-background);
	border-radius: 4px;
	overflow: hidden;
}

.progress {
	height: 100%;
	background: linear-gradient(90deg, var(--color-nju), var(--color-nju-lighter));
	border-radius: 4px;
}

/* 行动号召部分 */
.cta-section {
	text-align: center;
	padding: 6rem 4rem;
	background-color: var(--color-background-secondary);
}

.cta-section h2 {
	font-size: 2.5rem;
	margin-bottom: 1.5rem;
	color: var(--color-text);
}

.cta-section p {
	font-size: 1.6rem;
	color: var(--color-text-secondary);
	margin-bottom: 3rem;
	max-width: 700px;
	margin-left: auto;
	margin-right: auto;
}

.cta-buttons {
	display: flex;
	justify-content: center;
	gap: 1.5rem;
}

.outline-button {
	border: 2px solid var(--color-nju);
	color: var(--color-text);
	padding: 1.2rem 2.4rem;
	border-radius: 2rem;
	text-decoration: none;
	font-weight: 600;
	font-size: 1.6rem;
	display: flex;
	align-items: center;
	gap: 0.5rem;
	transition: all 0.3s ease;
}

.outline-button:hover {
	background-color: rgba(98, 45, 201, 0.1);
	transform: translateY(-2px);
	box-shadow: 0 4px 12px var(--color-border-hover-shadow-dark);
}

/* 页脚样式 */
.main-footer {
	background-color: var(--color-background);
	padding: 4rem 4rem 2rem;
	margin-bottom: 4rem;
	border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.footer-content {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
	gap: 3rem;
	margin-bottom: 3rem;
}

.footer-section p {
	color: var(--color-text-secondary);
	font-size: 1.4rem;
}

.footer-section h3 {
	font-size: 1.8rem;
	margin-bottom: 1.5rem;
	color: var(--color-text);
}

.footer-section ul {
	list-style: none;
	font-size: 1.4rem;
	color: var(--color-text-secondary);
	padding-inline-start: 0;
}

.footer-section ul li {
	margin-bottom: 0.8rem;
}

.footer-section ul li a {
	color: var(--color-text-secondary);
	text-decoration: none;
	transition: color 0.3s ease;
}

.footer-section ul li a:hover {
	color: var(--color-text);
}

.social-icons {
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 1rem;
}

.social-icons a {
	width: 40px;
	height: 40px;
	border-radius: 50%;
	background-color: var(--color-background-lighter);
	display: flex;
	align-items: center;
	justify-content: center;
	color: var(--color-text);
	font-size: 1.2rem;
	transition: all 0.3s ease;
}

.social-icons a:hover {
	background-color: var(--color-nju);
	transform: translateY(-5px);
}

/* 动画效果 */
@keyframes float {
	0%, 100% {
		transform: translateY(0);
	}
	50% {
		transform: translateY(-15px);
	}
}

@keyframes lineGrow {
	0% {
		width: 0;
	}
	100% {
		width: 100%;
	}
}

/* 响应式设计 */
@media (max-width: 1000px) {
	.hero-section {
		flex-direction: column;
		padding-top: 6rem;
	}

	.hero-content {
		max-width: 100%;
		text-align: center;
		margin-bottom: 4rem;
	}

	.hero-subtitle {
		max-width: 80%;
		margin-left: auto;
		margin-right: auto;
	}

	.hero-buttons {
		justify-content: center;
	}

	.eval-section {
		flex-direction: column;
		text-align: center;
	}

	.section-content {
		max-width: 100%;
		margin-bottom: 3rem;
	}

	.feature-item {
		flex-direction: column;
		align-items: center;
		text-align: center;
	}

	.prompt-section {
		flex-direction: column-reverse;
	}

	.section-visual {
		margin-bottom: 3rem;
	}
}

@media (max-width: 768px) {
	.nav-header {
		padding: 1rem 2rem;
		flex-direction: column;
		gap: 1rem;
	}

	.main-nav ul {
		gap: 1rem;
		flex-wrap: wrap;
		justify-content: center;
	}

	.hero-section,
	.features-section,
	.eval-section,
	.cta-section,
	.main-footer {
		padding: 4rem 2rem;
	}

	.hero-title {
		font-size: 2.5rem;
	}

	.dashboard-preview {
		width: 100%;
		max-width: 350px;
	}

	.footer-content {
		grid-template-columns: 1fr;
		text-align: center;
	}

	.footer-logo {
		justify-content: center;
	}

	.social-icons {
		justify-content: center;
	}
}
</style>