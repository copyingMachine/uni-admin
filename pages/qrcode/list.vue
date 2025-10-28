<template>
	<view class="fix-top-window">
		<view class="uni-header">
			<view class="uni-group hide-on-phone">
				<view class="uni-title"></view>
				<view class="uni-sub-title">{{$t('qrcode.text.describle')}}</view>
			</view>
			<view class="uni-group">
				<input class="uni-search" type="text" v-model="query" @confirm="search"
					:placeholder="$t('common.placeholder.query')" />
				<button class="uni-button" type="default" size="mini"
					@click="search">{{$t('common.button.search')}}</button>
				<!-- 	<button class="uni-button" type="primary" size="mini"
					@click="navigateTo('./add')">{{$t('common.button.add')}}</button> -->
				<button class="uni-button" type="warn" size="mini" :disabled="!selectedIndexs.length"
					@click="delTable">{{$t('common.button.batchDelete')}}</button>
				<!-- #ifdef H5 -->
				<!-- #ifndef VUE3 -->
				<!-- #endif -->
				<!-- #endif -->
			</view>
		</view>
		<view class="uni-container">
			<unicloud-db ref="udb" collection="opendb-app-list" field="appid,name,logo,downloadUrl" :where="where"
				page-data="replace" :orderby="orderby" :getcount="true" :page-size="options.pageSize"
				:page-current="options.pageCurrent" v-slot:default="{data,pagination,loading,error,options}"
				:options="options" loadtime="manual" @load="onqueryload">
				<uni-table ref="table" :loading="loading || addAppidLoading"
					:emptyText="error.message || $t('common.empty')" border stripe type="selection"
					@selection-change="selectionChange" class="table-pc">
					<uni-tr>
						<uni-th align="center" filter-type="search" @filter-change="filterChange($event, 'appid')"
							sortable @sort-change="sortChange($event, 'appid')">AppID</uni-th>
						<uni-th align="center" filter-type="search" @filter-change="filterChange($event, 'name')"
							sortable @sort-change="sortChange($event, 'name')">应用名称</uni-th>
						<uni-th align="center" filter-type="search" @filter-change="filterChange($event, 'description')"
							sortable @sort-change="sortChange($event, 'description')">二维码</uni-th>
						<uni-th align="center">logo</uni-th>
						<uni-th align="center" filter-type="search" width="400"
							@filter-change="filterChange($event, 'downloadUrl')" sortable
							@sort-change="sortChange($event, 'downloadUrl')">下载地址</uni-th>
						<uni-th align="center">操作</uni-th>
					</uni-tr>
					<uni-tr v-for="(item,index) in data" :key="index">
						<uni-td align="center">{{item.appid}}</uni-td>
						<uni-td align="center">{{item.name}}</uni-td>
						<uni-td align="center">
							<button v-if="item.downloadUrl" @click="showPop(item)" class="uni-button"
								size="mini">查看</button>
						</uni-td>
						<uni-td align="center">
							<image :src="item.logo || '../../static/logo.png'" crossOrigin="anonymous"
								style="height: 60rpx;border-radius: 10rpx;" mode="heightFix">
							</image>
						</uni-td>
						<uni-td align="center">{{item.downloadUrl}}</uni-td>
						<uni-td align="center">
							<view v-if="item.appid === appid"> - </view>
							<view v-else class="uni-group">
								<button @click="navigateTo('./edit?id='+item._id, false)" class="uni-button" size="mini"
									type="primary">{{$t('common.button.edit')}}</button>
								<button @click="confirmDelete(item._id)" class="uni-button" size="mini"
									type="warn">{{$t('common.button.delete')}}</button>
							</view>
						</uni-td>
					</uni-tr>
				</uni-table>
				<view class="uni-pagination-box">
					<!-- #ifndef MP -->
					<picker class="select-picker" mode="selector" :value="pageSizeIndex" :range="pageSizeOption"
						@change="changeSize">
						<button type="default" size="mini" :plain="true">
							<text>{{pageSizeOption[pageSizeIndex]}} {{$t('common.piecePerPage')}}</text>
							<uni-icons class="select-picker-icon" type="arrowdown" size="12" color="#999"></uni-icons>
						</button>
					</picker>
					<!-- #endif -->
					<uni-pagination show-icon :page-size="pagination.size" v-model="pagination.current"
						:total="pagination.count" @change="onPageChanged" />
				</view>
			</unicloud-db>
		</view>
		<uni-popup ref="popup" type="center">
			<view class="img">
				<image :src="qrcodeUrl" style="width: 100%;height: 100%"></image>
				<!-- 	<view class="logo">
					<image :src="logo" style="width: 100%;height: 100%;border-radius: 10rpx;" mode="heightFix" />
				</view> -->
			</view>
		</uni-popup>
		<!-- #ifndef H5 -->
		<fix-window />
		<!-- #endif -->
	</view>
</template>
<script>
	import qrcode from 'qrcode'
	import {
		enumConverter,
		filterToWhere
	} from '../../js_sdk/validator/opendb-app-list.js';
	import {
		mapState
	} from 'vuex'
	const db = uniCloud.database()
	// 表查询配置
	const dbOrderBy = '' // 排序字段
	const dbSearchFields = [] // 模糊搜索字段，支持模糊搜索的字段列表
	// 分页配置
	const pageSize = 20
	const pageCurrent = 1
	const orderByMapping = {
		"ascending": "asc",
		"descending": "desc"
	}

	function creatCanvas(content, imgUrl) {
		var canvas = document.createElement('canvas')
		var ctx = canvas.getContext('2d');
		canvas.width = 400;
		canvas.height = 400;
		qrcode.toCanvas(canvas, content, {
			errorCorrectionLevel: "M", //容错率L（低）H(高)
			margin: 1, //二维码内边距，默认为4。单位px
			height: '400', //二维码高度
			width: '400', //二维码宽度
			color: {
				dark: '#333', // 二维码背景颜色
				light: '#fff', // 二维码前景颜色
			}
		})
		var img = new Image();
		return new Promise(res => {
			img.onload = function(e) {
				ctx.drawImage(img, 150, 150, 100, 100)
				res(canvas.toDataURL())
			}
			img.src = 'data:image/png;base64,' + imgUrl
		})
	}
	export default {
		data() {
			return {
				query: '',
				where: '',
				orderby: dbOrderBy,
				orderByFieldName: "",
				selectedIndexs: [],
				pageSizeIndex: 0,
				pageSizeOption: [20, 50, 100, 500],
				options: {
					pageSize,
					pageCurrent,
					filterData: {},
					...enumConverter
				},
				logo: '../../static/logo.png',
				qrcodeUrl: '',
				addAppidLoading: true
			}
		},
		onLoad() {
			this._filter = {}
		},
		onReady() {
			this.$refs.udb.loadData()
		},
		computed: {
			...mapState('app', ['appName', 'appid'])
		},
		watch: {
			pageSizeIndex: {
				immediate: true,
				handler(val, old) {
					this.options.pageSize = this.pageSizeOption[val]
					this.options.pageCurrent = 1
					this.$nextTick(() => {
						this.loadData()
					})
				}
			}
		},
		methods: {
			async showPop({ name, logo, downloadUrl }) {
				const url =
					`${window.location.origin}/#/pages/demo/downloadGuide?name=${name}&logo=${logo}&downloadUrl=${downloadUrl}`
				const custom = uniCloud.importObject('custom') //第一步导入云对象
				const res = await custom.createQrcode(logo, { responseType: 'arraybuffer' })
				this.$refs.popup.open()
				this.qrcodeUrl = await creatCanvas(url, res.data)
				// uni.request({
				// 	url: logo,
				// 	responseType: 'arraybuffer',
				// 	success: async (res) => {
				// 		const base64String = window.btoa(String.fromCharCode(...new Uint8Array(res.data)))
				// 		this.$refs.popup.open()
				// 		this.qrcodeUrl = await creatCanvas(url, base64String)
				// 	}
				// });
			},
			onqueryload(data) {
				this.addAppidLoading = false
			},
			changeSize(e) {
				this.pageSizeIndex = e.detail.value
			},
			getWhere() {
				const query = this.query.trim()
				if (!query) {
					return ''
				}
				const queryRe = new RegExp(query, 'i')
				return dbSearchFields.map(name => queryRe + '.test(' + name + ')').join(' || ')
			},
			search() {
				const newWhere = this.getWhere()
				this.where = newWhere
				this.loadData()
			},
			loadData(clear = true) {
				this.$refs.udb.loadData({
					clear
				})
			},
			onPageChanged(e) {
				this.selectedIndexs.length = 0
				this.$refs.table.clearSelection()
				this.$refs.udb.loadData({
					current: e.current
				})
			},
			navigateTo(url, clear) {
				// clear 表示刷新列表时是否清除页码，true 表示刷新并回到列表第 1 页，默认为 true
				uni.navigateTo({
					url,
					events: {
						refreshData: () => {
							this.loadData(clear)
						}
					}
				})
			},
			// 多选处理
			selectedItems() {
				var dataList = this.$refs.udb.dataList
				return this.selectedIndexs.map(i => dataList[i]._id)
			},
			// 批量删除
			delTable() {
				console.warn(
					"删除应用，只能删除应用表 opendb-app-list 中的应用数据记录，不能删除与应用关联的其他数据，例如：使用升级中心 uni-upgrade-center 等插件产生的数据（应用版本数据等）"
					)
				this.$refs.udb.remove(this.selectedItems(), {
					success: (res) => {
						this.$refs.table.clearSelection()
					}
				})
			},
			// 多选
			selectionChange(e) {
				this.selectedIndexs = e.detail.index
			},
			confirmDelete(id) {
				console.warn(
					"删除应用，只能删除应用表 opendb-app-list 中的应用数据记录，不能删除与应用关联的其他数据，例如：使用升级中心 uni-upgrade-center 等插件产生的数据（应用版本数据等）"
					)
				this.$refs.udb.remove(id, {
					success: (res) => {
						this.$refs.table.clearSelection()
					}
				})
			},
			sortChange(e, name) {
				this.orderByFieldName = name;
				if (e.order) {
					this.orderby = name + ' ' + orderByMapping[e.order]
				} else {
					this.orderby = ''
				}
				this.$refs.table.clearSelection()
				this.$nextTick(() => {
					this.$refs.udb.loadData()
				})
			},
			filterChange(e, name) {
				this._filter[name] = {
					type: e.filterType,
					value: e.filter
				}
				let newWhere = filterToWhere(this._filter, db.command)
				if (Object.keys(newWhere).length) {
					this.where = newWhere
				} else {
					this.where = ''
				}
				this.$nextTick(() => {
					this.$refs.udb.loadData()
				})
			}
		}
	}
</script>
<style lang="scss" scoped>
	.img {
		width: 200px;
		height: 200px;
		position: relative;

		.logo {
			width: 50px;
			height: 50px;
			padding: 6rpx;
			background-color: #fff;
			border-radius: 10rpx;
			position: absolute;
			left: 50%;
			top: 50%;
			transform: translate(-50%, -50%);
		}
	}
</style>
