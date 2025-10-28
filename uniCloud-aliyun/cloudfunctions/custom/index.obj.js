// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
module.exports = {
	_before: function() { // 通用预处理器
	},
	/**
	 * createQrcode方法描述
	 * @param1 {string} param1 参数1描述
	 * @returns {object} 返回值描述
	 */
	async createQrcode(logo) {
		// 参数校验，如无参数则不需要
		if (!logo) {
			return {
				errCode: 'PARAM_IS_NULL',
				errMsg: '参数不能为空'
			}
		}
		const res = await uniCloud.httpclient.request(logo, { responseType: 'arraybuffer' })
		const data = res.data.toString('base64')
		// 返回结果
		return { data }
	}
}
