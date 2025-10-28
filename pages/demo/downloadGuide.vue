<template>
	<view>
		<view class="header" v-if="isApp">
			<view class="text"> 点击右上角按钮，然后在弹出的菜单中，点击在浏览器中打开，即可安装</view>
			<image src="@/static/alert-arrow.png" mode="widthFix"></image>
		</view>
		<view class="content">
			<view class="name"> {{appInfor.name}} </view>
			<image :src="appInfor.logo || '../../static/logo.png'" style="height: 200rpx;border-radius: 10rpx;"
				mode="heightFix"></image>
			<view class="tips">适用于安卓设备</view>
			<button type="primary" class="uni-button" @click="download">安装</button>
		</view>
		<uni-popup ref="popup" type="top">
			<view style="background-color: #636363;">
				<image src="@/static/outbrowser_backdrop@2x.png" mode="widthFix" alt="" style="width: 750rpx;">
			</view>
		</uni-popup>
	</view>
</template>
<script>
	const u = navigator.userAgent.toLowerCase()
	const isApp = u.match(/MicroMessenger/i) == "micromessenger" || u.match(/WeiBo/i) == "weibo" || (u.indexOf('qq') !== -
		1 && u.indexOf('mqqbrowser') === -1) || /alipay/ig.test(u) || u.indexOf('dingtalk') !== -1
	export default {
		data() {
			return {
				appInfor: {},
				isApp: isApp
			}
		},
		async onLoad(appInfor) {
			console.log(appInfor)
			this.appInfor = appInfor
		},
		methods: {
			async download() {
				if (isApp) return this.$refs.popup.open()
				const a = document.createElement('a')
				a.href = this.appInfor.downloadUrl
				a.download = this.appInfor.name
				document.body.appendChild(a)
				a.click()
				document.body.removeChild(a)
			}
		}
	}
</script>
<style lang="scss" scoped>
	.header {
		display: flex;
		padding: 20rpx;
		background-color: #343434;
		font-size: 28rpx;
		color: #aaa;

		.text {
			flex: 1;
			padding: 40rpx 6rpx 40rpx 40rpx;
		}

		image {
			width: 60rpx;
		}
	}

	.content {
		display: grid;
		grid-template-rows: 200rpx auto 100rpx auto;
		place-items: center;

		.name {
			font-size: 60rpx;
		}

		.tips {
			color: #666;
		}
	}
</style>
