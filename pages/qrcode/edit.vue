<template>
	<view class="uni-container">
		<uni-forms ref="form" :value="formData" validateTrigger="bind">
			<uni-forms-item name="appid" label="AppID" required>
				<uni-easyinput :disabled="true" placeholder="应用AppID" v-model="formData.appid"></uni-easyinput>
			</uni-forms-item>
			<uni-forms-item name="name" label="应用名称" required>
				<uni-easyinput :disabled="true" placeholder="应用名称" v-model="formData.name"></uni-easyinput>
			</uni-forms-item>
			<uni-forms-item label="上传logo">
				<uni-file-picker v-model="logoFile" file-extname="png" :disabled="!!formData.logo" returnType="object"
					file-mediatype="all" limit="1" @success="packageUploadSuccess($event,'logo')" @delete="packageDelete($event,'logo')">
					<button type="primary" size="mini" @click="selectFile('logo')">选择文件</button>
				</uni-file-picker>
			</uni-forms-item>
			<uni-forms-item name="logo" label="logo地址" required>
				<uni-easyinput placeholder="logo地址" v-model="formData.logo"></uni-easyinput>
			</uni-forms-item>
			<uni-forms-item label="上传app">
				<uni-file-picker v-model="appFile" file-extname="apk" :disabled="!!formData.downloadUrl" returnType="object"
					file-mediatype="all" limit="1" @success="packageUploadSuccess($event,'downloadUrl')" @delete="packageDelete($event,'downloadUrl')">
					<button type="primary" size="mini" @click="selectFile('downloadUrl')">选择文件</button>
				</uni-file-picker>
			</uni-forms-item>
			<uni-forms-item name="downloadUrl" label="app下载地址" required>
				<uni-easyinput placeholder="app下载地址" v-model="formData.downloadUrl"></uni-easyinput>
			</uni-forms-item>
			<!-- 	<uni-forms-item name="description" label="应用描述" required>
				<textarea placeholder="应用描述" @input="binddata('description', $event.detail.value)"
					class="uni-textarea-border" v-model="formData.description"></textarea>
			</uni-forms-item> -->
			<view class="uni-button-group">
				<button type="primary" class="uni-button" style="width: 100px;"
					@click="submit">{{$t('common.button.submit')}}</button>
				<navigator open-type="navigateBack" style="margin-left: 15px;">
					<button class="uni-button" style="width: 100px;">{{$t('common.button.back')}}</button>
				</navigator>
			</view>
		</uni-forms>
	</view>
</template>
<script>
	import { validator } from '../../js_sdk/validator/opendb-app-list.js';
	const db = uniCloud.database();
	const dbCmd = db.command;
	const dbCollectionName = 'opendb-app-list';

	function getValidator(fields) {
		let result = {}
		for (let key in validator) {
			if (fields.includes(key)) {
				result[key] = validator[key]
			}
		}
		return result
	}
	export default {
		data() {
			let formData = {
				"appid": "",
				"name": "",
				"description": "",
				"create_date": null
			}
			return {
				logoFile: null,
				appFile: null,
				formData,
				formOptions: {},
				rules: {
					...getValidator(Object.keys(formData))
				}
			}
		},
		onLoad(e) {
			if (e.id) {
				const id = e.id
				this.formDataId = id
				this.getDetail(id)
			}
		},
		onReady() {
			this.$refs.form.setRules(this.rules)
		},
		methods: {
			/**
			 * 触发表单提交
			 */
			submit() {
				uni.showLoading({
					mask: true
				})
				this.$refs.form.validate().then((res) => {
					console.log(111, res)
					this.submitForm(res)
				}).catch(() => {
					uni.hideLoading()
				})
			},
			submitForm(value) {
				// 使用 clientDB 提交数据
				db.collection(dbCollectionName).doc(this.formDataId).update(value).then((res) => {
					uni.showToast({
						title: '修改成功'
					})
					this.getOpenerEventChannel().emit('refreshData')
					setTimeout(() => uni.navigateBack(), 500)
				}).catch((err) => {
					uni.showModal({
						content: err.message || '请求服务失败',
						showCancel: false
					})
				}).finally(() => {
					uni.hideLoading()
				})
			},
			/**
			 * 获取表单数据
			 * @param {Object} id
			 */
			getDetail(id) {
				uni.showLoading({
					mask: true
				})
				db.collection(dbCollectionName).doc(id).field("appid,name,logo,downloadUrl").get().then((res) => {
					const data = res.result.data[0]
					if (data) {
						this.formData = data
					}
				}).catch((err) => {
					uni.showModal({
						content: err.message || '请求服务失败',
						showCancel: false
					})
				}).finally(() => {
					uni.hideLoading()
				})
			},
			packageUploadSuccess(res,props) {
				uni.showToast({
					icon: 'success',
					title: '上传成功',
					duration: 800
				})
				this.formData[props] = res.tempFilePaths[0]
			},
			async packageDelete(res,props) {
				if (!this.formData[props]) return;
				let [deleteRes] = await this.$request('deleteFile', {
					fileList: [res.tempFilePath]
				}, {
					functionName: 'upgrade-center'
				})
				if (deleteRes.success) {
					uni.showToast({
						icon: 'success',
						title: '删除成功',
						duration: 800
					})
					this.$refs.form.clearValidate(props)
				}
			},
			selectFile(props) {
				if (this.formData[props]) {
					uni.showToast({
						icon: 'none',
						title: '只可上传一个文件，请删除已上传后重试',
						duration: 1000
					});
				}
			}
		}
	}
</script>
