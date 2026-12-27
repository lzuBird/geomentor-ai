/* Original questions. Row order within each skill is introductory, applied, advanced. */
(function (root) {
  const source = {
    contours: [
      'What does one contour represent?~一条等高线表示什么？|Points at the same elevation~海拔相同的点|Points at the same slope~坡度相同的点|A watershed boundary~流域边界|A fixed travel distance~固定的行程|Every point on a contour has the same elevation relative to the reference datum.~同一条等高线上所有点相对于基准面的高程相同。',
      'With the same scale and contour interval, which area is steepest?~比例尺和等高距相同，哪里最陡？|The area with the closest contours~等高线最密处|The area with the widest gaps~等高线最稀处|The area with the highest contour label~标注海拔最高处|The area with the longest contour~等高线最长处|The same vertical step occurs over a shorter horizontal distance where contours are closer.~等高线较密处，在较短水平距离内就发生了同样的垂直变化。',
      'A trail rises 45 m over 180 m horizontally. What is its percent grade?~道路在 180 米水平距离内上升 45 米，百分比坡度是多少？|25%~25%|4%~4%|40%~40%|400%~400%|Divide vertical rise by horizontal run, then multiply by 100. 45 ÷ 180 × 100 = 25%.~用高差除以水平距离并乘 100。45 ÷ 180 × 100 = 25%。'
    ],
    watershed: [
      'What do sites in the same surface watershed share?~同一地表流域内的地点共享什么？|A drainage outlet~同一排水出口|The same elevation~同一海拔|The same land use~同一土地利用类型|Identical rainfall~完全相同的降雨|The boundary is defined by runoff reaching a common outlet, regardless of elevation or land use.~流域由径流汇达同一出口界定，内部海拔和用地可以不同。',
      'Which feature usually separates neighboring surface catchments?~通常什么地貌分隔相邻地表集水区？|A ridge or drainage divide~山脊或分水岭|The main valley floor~主河谷谷底|The river mouth only~仅有河口|A line of constant rainfall~等降水量线|Runoff on opposite sides of a divide follows different downhill flow paths.~分水岭两侧的径流沿不同的下坡路径流动。',
      'You move a stream outlet downstream, past a tributary confluence. How does its contributing area change?~把出水口移到支流交汇点下游，汇水面积如何变化？|It includes the tributary catchment~会纳入该支流的集水区|It loses all upstream terrain~失去所有上游区域|It is unchanged by the new outlet~不受出口移动影响|It includes only the confluence point~只纳入交汇点|Water from the tributary can now reach the downstream outlet, so its catchment contributes.~支流来水可以到达新的下游出口，因此其集水区将被纳入。'
    ],
    erosion: [
      'What is sediment deposition?~泥沙沉积是什么？|Sediment settles and accumulates~泥沙落下并累积|Sediment is removed from bedrock~泥沙从基岩被剥离|Sediment is measured in a lab~在实验室测量泥沙|Water reaches its boiling point~水达到沸点|Deposition adds transported material to a surface when flow can no longer keep it moving.~当水流无法继续搬运物质时，物质会在地表堆积。',
      'Where is a point bar usually found in a meander?~曲流点坝通常位于哪里？|The inside of the bend~弯道内侧|The outside cut bank~外侧侵蚀岸|Under the drainage divide~分水岭下方|Only at the river source~仅在河源|Slower flow on the inner bank favors deposition, building a point bar.~内岸水流通常较慢，易发生沉积并形成点坝。',
      'A stream enters a quiet reservoir. Where will coarse gravel generally settle relative to silt?~溪流流入平静水库，粗砾通常比粉砂沉积在何处？|Closer to the inflow~更靠近入水口|Farther from the inflow~更远离入水口|At exactly the same point~在同一点|Only beyond the dam~仅在坝外|Coarser particles generally settle faster as flow slows. Fine suspended sediment can travel farther.~流速减慢时粗粒通常沉降较快，细悬浮泥沙可以输送得更远。'
    ],
    density: [
      'Which expression gives arithmetic population density?~算术人口密度怎样计算？|Population ÷ total area~人口数 ÷ 总面积|Area ÷ population~面积 ÷ 人口数|Births ÷ area~出生人数 ÷ 面积|Population × area~人口数 × 面积|Arithmetic density reports people per unit of total area.~算术人口密度表示单位总面积内的人口数。',
      'A district has 36,000 people and covers 90 km². What is its density?~某区有 36,000 人，面积 90 平方千米，人口密度是多少？|400 people/km²~400 人/平方千米|40 people/km²~40 人/平方千米|900 people/km²~900 人/平方千米|3,240 people/km²~3,240 人/平方千米|36,000 ÷ 90 = 400 people per square kilometer.~36,000 ÷ 90 = 400 人/平方千米。',
      'Two districts have identical mean densities. Which conclusion follows?~两个区平均人口密度相同，可以得出什么结论？|Their population-to-area ratios are equal~人口与面积的比值相等|Their populations are equal~人口相等|Their settlement patterns are identical~聚落分布完全一样|Their land areas are equal~面积相等|Equal ratios impose no equality on either component or on the internal distribution.~比值相同不要求分子或分母分别相同，也不意味着内部空间分布一致。'
    ],
    migration: [
      'What is net migration?~净迁移量是什么？|Arrivals minus departures~迁入数减迁出数|Births minus deaths~出生数减死亡数|Arrivals plus departures~迁入数加迁出数|Departures divided by arrivals~迁出数除以迁入数|Net migration measures the balance of people moving into and out of an area.~净迁移量衡量一个地区人口流入和流出的差额。',
      'A town gains 850 arrivals and sees 970 departures. What is net migration?~城镇迁入 850 人、迁出 970 人，净迁移量是多少？|−120~−120|+120~+120|+1,820~+1,820|−850~−850|850 − 970 = −120. More people left than arrived.~850 − 970 = −120，迁出大于迁入。',
      'Population rose by 260 while natural change was −40. What was net migration?~总人口增加 260 人，自然增长量为 −40 人，净迁移量是多少？|+300~+300|+220~+220|−300~−300|−40~−40|Total change equals natural change plus net migration, so 260 − (−40) = 300.~总变化等于自然增长量加净迁移量，因此 260 − (−40) = 300。'
    ],
    central: [
      'What does threshold mean in central place theory?~中心地理论中的门槛指什么？|Minimum demand to sustain a service~维持服务所需的最低需求|Highest peak around a settlement~聚落附近的最高山峰|Maximum distance traveled by shoppers~消费者最大出行距离|A fixed boundary shared by all services~所有服务共有的固定边界|Threshold is minimum demand. Maximum willingness to travel describes range.~门槛是最低需求，最大愿意出行距离描述的是服务范围。',
      'Why is a specialist hospital usually more widely spaced than a convenience shop?~专科医院为何通常比便利店分布得疏？|It needs greater demand and draws from farther away~需求门槛高且吸引更远的服务对象|It always serves a smaller area~服务范围总是更小|It has no demand threshold~没有需求门槛|Its services are bought daily by everyone~其服务每人每天都要购买|In the idealized model, high-order services need a larger customer base and often draw people over longer distances.~理想模型中的高级服务需要更广的需求基础，往往吸引更远的服务对象。',
      'Which condition most directly undermines the assumption of uniform transport cost by distance?~什么条件最直接破坏同距离运输成本均匀的假设？|A river with only one bridge~仅有一座桥的河流|The same fare per kilometer everywhere~处处相同的每千米资费|Equal purchasing power everywhere~处处相等的购买力|Uniform population density~均匀的人口密度|The bridge imposes route-dependent detours, so equally distant places can have different travel costs.~单一桥梁使部分路线绕行，直线距离相同地点的出行成本可能不同。'
    ],
    lapse: [
      'Which observation indicates a temperature inversion?~哪个观测说明存在逆温？|Air at 500 m is warmer than at 100 m~500 米处空气比 100 米处更暖|Air at 500 m is cooler than at 100 m~500 米处空气比 100 米处更冷|Pressure decreases with height~气压随高度降低|Rainfall differs between months~月降水量不同|An inversion is a layer in which temperature rises with height.~逆温是指气温随高度升高而上升的现象。',
      'At 500 m, air is 19 °C. At 5 °C/km cooling, estimate temperature at 1,300 m.~500 米处气温 19 ℃，每千米降温 5 ℃，估算 1,300 米处气温。|15 °C~15 ℃|14 °C~14 ℃|23 °C~23 ℃|18 °C~18 ℃|Height increases 0.8 km. Cooling is 5 × 0.8 = 4 °C, leaving 15 °C.~升高 0.8 千米，降温 5 × 0.8 = 4 ℃，结果为 15 ℃。',
      'Observed temperatures are 20 °C at 0.2 km and 15 °C at 1.2 km. What is the mean cooling rate?~0.2 千米和 1.2 千米处观测气温为 20 ℃、15 ℃，平均递减率是多少？|5 °C/km~5 ℃/千米|15 °C/km~15 ℃/千米|−20 °C/km~−20 ℃/千米|1 °C/km~1 ℃/千米|A 5 °C drop across a 1.0 km height gain gives 5 °C/km.~高差为 1.0 千米，气温降低 5 ℃，结果为 5 ℃/千米。'
    ],
    climograph: [
      'What do bars show on a conventional climate graph with a temperature line?~带气温折线的常见气候图中，柱形表示什么？|Monthly precipitation totals~月降水总量|Daily mean temperature~日均温|Wind direction~风向|Maximum air pressure~最高气压|The bars represent precipitation accumulated during each month. The line tracks monthly mean temperature.~柱形显示各月累计降水量，折线表示月均温。',
      'The warmest and coldest monthly means are 27 °C and −3 °C. What is the annual temperature range?~最热与最冷月均温为 27 ℃ 和 −3 ℃，气温年较差是多少？|30 °C~30 ℃|24 °C~24 ℃|−30 °C~−30 ℃|27 °C~27 ℃|Subtract the coldest monthly mean from the warmest. 27 − (−3) = 30 °C.~最热月均温减最冷月均温。27 − (−3) = 30 ℃。',
      'Site A receives 60 mm every month. Site B receives 120 mm in six months and 0 mm in six months. Which comparison is correct?~A 地每月降水 60 毫米；B 地六个月各 120 毫米，其余六个月为 0。正确的比较是什么？|Same annual total, different seasonality~年降水量相同，但季节性不同|A has twice B’s annual total~A 的年降水量为 B 的两倍|B has twice A’s annual total~B 的年降水量为 A 的两倍|Same annual total and monthly distribution~年总量和月份分布均相同|Both total 720 mm. B concentrates its rain in half the year.~两地年总量均为 720 毫米，但 B 的降水集中在半年。'
    ],
    'rain-shadow': [
      'What often happens as moist air rises on a mountain’s windward face?~湿空气在山体迎风坡抬升时通常会怎样？|It expands and cools~膨胀并冷却|It compresses and warms~压缩并升温|Its temperature is always fixed~温度总是不变|It loses all water instantly~瞬间失去所有水分|Pressure falls with height, so rising air expands and cools. Saturation can lead to condensation.~气压随高度降低，上升空气膨胀冷却，达到饱和后可能凝结。',
      'With prevailing west winds over a north–south ridge, where is the leeward slope?~盛行西风越过南北走向山脊，背风坡在哪一侧？|East~东侧|West~西侧|North only~仅北侧|South only~仅南侧|A west wind comes from the west. The east slope lies downwind of the ridge.~西风从西侧吹来，东坡在山脊下风方向。',
      'Why can descending air on the leeward side have lower relative humidity?~为何背风侧下沉空气的相对湿度可能更低？|Warming raises saturation vapor pressure~增温使饱和水汽压升高|Warming always adds liquid water~增温必然增加液态水|Descending air always cools~下沉气流总会降温|Saturation vapor pressure always falls during warming~增温时饱和水汽压总会下降|With no added moisture, compression warming raises saturation vapor pressure and usually decreases relative humidity.~没有额外水汽补充时，压缩增温使饱和水汽压升高，通常降低相对湿度。'
    ],
    reflectance: [
      'What does a reflectance of 0.35 represent?~反射率 0.35 表示什么？|35% of incident radiant energy reflected under the defined conditions~指定条件下反射 35% 的入射辐射能量|35% permanently absorbed~永久吸收 35%|35 W of reflected power in every case~任何情况下都反射 35 瓦|A wavelength of 0.35 m~波长 0.35 米|Reflectance is a dimensionless ratio. Multiplying 0.35 by 100 gives the percentage.~反射率无量纲，0.35 乘以 100 后得到百分比。',
      'Which signal is usually stronger for healthy green leaves?~健康绿叶通常在哪个波段的反射更强？|Near-infrared reflectance relative to red~近红外反射相对红光更强|Red reflectance relative to near infrared~红光反射相对近红外更强|Red and near infrared must be equal~红光与近红外必然相等|Both reflectances must be zero~二者的反射率必为零|Chlorophyll absorbs red light, while leaf structure scatters near-infrared radiation strongly.~叶绿素吸收红光，而叶片结构使近红外辐射产生较强散射。',
      'Identical targets show different raw counts on hazy and clear days. What best supports a surface comparison?~同一目标在霾天和晴天的原始像元值不同，怎样更适合比较地表？|Use corrected, comparable surface reflectance products~使用经过校正、可比较的地表反射率产品|Compare raw counts directly regardless of conditions~忽略条件直接比较原始像元值|Assume haze changes the target material~认定霾改变了目标材质|Replace both bands with elevation~用海拔代替波段数据|Calibration and atmospheric correction help account for sensor response and atmospheric effects; masks can remove unusable observations.~定标和大气校正有助于处理传感器与大气影响，掩膜可去掉不可用观测。'
    ],
    ndvi: [
      'Which pair is used in the conventional NDVI formula?~常规 NDVI 公式用哪两个波段？|Near infrared and red~近红外和红光|Red and blue~红光和蓝光|Green and thermal infrared~绿光和热红外|Near infrared and elevation~近红外和高程|The red band responds to chlorophyll absorption and near infrared to leaf structure. The normalized difference combines them.~红光响应叶绿素吸收，近红外反映叶片结构，归一化差值将两者合并。',
      'NIR reflectance is 0.60 and red is 0.20. What is NDVI?~近红外反射率为 0.60、红光为 0.20，NDVI 是多少？|0.50~0.50|0.40~0.40|0.80~0.80|−0.50~−0.50|(0.60 − 0.20) ÷ (0.60 + 0.20) = 0.40 ÷ 0.80 = 0.50.~(0.60 − 0.20) ÷ (0.60 + 0.20) = 0.40 ÷ 0.80 = 0.50。',
      'If both reflectances are 0, how should the pixel’s NDVI be handled?~两个波段反射率均为 0，应如何处理该像元的 NDVI？|Treat it as undefined or mask it~视为未定义或进行掩膜|Set it to +1~设为 +1|Set it to −1~设为 −1|Always assign zero~一律赋值为 0|The denominator is zero and 0/0 is undefined. Equal positive inputs would yield zero instead.~分母等于零，0/0 未定义。两个相等的正输入才会得到零。'
    ],
    resolution: [
      'Which square pixel size provides finer spatial sampling?~哪个方形像元尺寸能提供更细的空间采样？|5 m~5 米|20 m~20 米|100 m~100 米|1 km~1 千米|A 5 m pixel represents the smallest ground footprint of the listed sizes.~5 米像元在所给选项中对应最小的地面覆盖范围。',
      'What is the ground area of a square 20 m pixel?~边长为 20 米的方形像元对应多少地面面积？|400 m²~400 平方米|40 m²~40 平方米|20 m²~20 平方米|200 m²~200 平方米|Multiply width by height. 20 m × 20 m = 400 m².~用宽乘高。20 米 × 20 米 = 400 平方米。',
      'You resample 30 m imagery to a 5 m grid. What can you conclude?~把 30 米影像重采样为 5 米网格，可以得出什么结论？|The grid is finer, but no new details are observed~输出网格变细，未增加新观测细节|True sensor resolution is now 5 m~真实传感器分辨率变为 5 米|Each new pixel is an independent observation~每个新像元都是独立观测|The original scene is now observed six times~原场景被重新观测六次|Interpolation estimates values from the existing samples. It cannot independently observe subpixel features.~插值根据现有样本估计数值，无法独立观测原像元内部特征。'
    ],
    coordinates: [
      'What is the latitude of any point on the equator?~赤道上任一点的纬度是多少？|0°~0°|90° N~北纬 90°|90° S~南纬 90°|180°~180°|The equator defines zero latitude. Longitudes can vary along it.~赤道定义纬度零点，沿赤道经度可以变化。',
      'What is the smaller longitude difference from 179° E to 179° W?~从东经 179° 到西经 179° 的较小经度差是多少？|2°~2°|358°~358°|179°~179°|0°~0°|The short path crosses the 180° meridian. The wrapped difference is 360° − 358° = 2°.~较短方向跨越 180° 经线，环绕校正后的经度差为 360° − 358° = 2°。',
      'Along the 60° parallel of a sphere, how long is a 1° longitude arc relative to one at the equator?~在球面 60° 纬线上，1° 经度弧长是赤道处的多少？|One half~二分之一|The same~一样长|Twice as long~两倍|One quarter~四分之一|Parallel radius scales with cos(latitude). cos(60°) = 0.5, so the arc is half as long.~纬圈半径按纬度余弦缩放，cos(60°) = 0.5，因此弧长为一半。'
    ],
    projection: [
      'Which property is preserved by an equal-area projection?~等积投影保持什么性质？|Relative area~相对面积|Every local angle~所有局部角度|Every direction between any two points~任意两点间的所有方位|Every distance~所有距离|Equal-area projections preserve area ratios; shape distortion may vary across the map.~等积投影保持面积比，形状变形可以随位置变化。',
      'Why does high-latitude land look enlarged on Mercator?~高纬度陆地为何在墨卡托地图上看起来被放大？|Local scale increases with latitude magnitude~局部比例尺因子随纬度绝对值增大|Latitude degrees grow longer on the sphere~球面纬度每度弧长增大|The projection preserves all areas~该投影保持全部面积|Longitude is not plotted~该投影未绘制经度|Spherical Mercator scales by sec(latitude) locally in both directions, inflating area at high latitudes.~球面墨卡托局部在两个方向都按纬度正割放大，导致高纬面积膨胀。',
      'At 60° latitude in spherical Mercator, what is the local area factor relative to the equator?~球面墨卡托投影中，60° 纬度处相对赤道的局部面积放大倍数是多少？|4~4|2~2|0.5~0.5|1~1|Local linear scale is 1 ÷ cos 60° = 2. Areas scale by its square, 2 × 2 = 4.~局部线尺度为 1 ÷ cos 60° = 2，面积按其平方放大，2 × 2 = 4。'
    ],
    overlay: [
      'Which GIS operation keeps areas shared by both polygon layers?~哪项 GIS 操作保留两个面图层共有的区域？|Intersection~相交|Union~联合|Buffer~缓冲区|Dissolve only~单独融合|Intersection retains only the overlapping geometry between datasets.~相交只保留输入数据之间重叠的几何区域。',
      'One polygon covers 10 km² and another 7 km². Their overlap is 3 km². What is their combined footprint?~两个面的面积分别为 10 与 7 平方千米，重叠 3 平方千米。合计覆盖面积是多少？|14 km²~14 平方千米|17 km²~17 平方千米|20 km²~20 平方千米|3 km²~3 平方千米|Add both areas and subtract the doubly counted overlap: 10 + 7 − 3 = 14 km².~相加后减去被计算两次的重叠部分：10 + 7 − 3 = 14 平方千米。',
      'One layer is longitude/latitude and another uses a projected CRS. What should a basic planar overlay workflow do first?~一个图层使用经纬度，另一个使用投影坐标系。进行基本平面叠加前，应先做什么？|Verify both CRS definitions and transform to a suitable common CRS~核对两者坐标系定义并转换到合适的共同坐标系|Relabel degrees as meters without transforming~不转换，直接把度重标为米|Reverse both coordinate axes~反转两者的坐标轴|Ignore CRS because shapes are polygons~因为图形是面，所以忽略坐标系|Coordinates have meaning only in their stated reference systems. Transform the geometries before comparing them in a common plane.~坐标只有结合参考系才有意义。比较前应把几何转换到共同平面。'
    ],
    sampling: [
      'Which is an example of stratified sampling?~哪个是分层抽样的例子？|Sample sites separately from each land-cover class~在各土地覆盖类别中分别抽样|Sample only the nearest five sites~只抽最近的五个点|Use the single largest field~只调查最大的地块|Measure only the easiest road~只沿最容易到达的道路测量|Stratification first groups the sampling frame, then samples within groups.~分层抽样先对抽样框分组，再在每组内抽样。',
      'A landscape is 70% forest and 30% farmland. In a proportional sample of 50 sites, how many should be forest sites?~林地占 70%，农田占 30%。按比例抽取 50 个点，林地点位多少？|35~35|15~15|25~25|50~50|Proportional allocation uses the forest share: 0.70 × 50 = 35.~按林地比例分配，0.70 × 50 = 35。',
      'A fixed-interval survey samples crop rows aligned with recurring strips. What is a major risk?~等间隔抽样恰好与周期性作物条带同向且间距相近，主要风险是什么？|Systematic spacing aligns with periodic variation~抽样间隔与空间周期重合|The sample size becomes negative~样本数出现负值|Spatial variation disappears~空间差异消失|All points become truly independent~所有点变成真正独立|Periodic alignment can repeatedly sample the same phase of a pattern, underrepresenting other conditions.~周期重合可能让样点总落在同一类位置，使其他空间条件代表不足。'
    ],
    correlation: [
      'What does r = −0.88 suggest?~r = −0.88 表明什么？|Strong negative linear association~较强的负线性关联|Strong positive linear association~较强的正线性关联|A guaranteed causal effect~有确定因果效应|No linear association~没有线性关联|The sign is negative and the absolute value is close to 1, consistent with a strong negative linear pattern.~符号为负且绝对值接近 1，符合较强的负线性关系。',
      'For X = [1, 2, 3] and Y = [3, 5, 7], what is Pearson r?~X = [1, 2, 3]、Y = [3, 5, 7]，皮尔逊 r 为多少？|+1~+1|0~0|−1~−1|+2~+2|Y = 2X + 1 is an exact increasing straight line, which implies r = +1.~Y = 2X + 1 是严格的正斜率直线，因此 r = +1。',
      'A symmetric U-shaped scatterplot has r near zero. What can you infer?~对称 U 形散点图的 r 接近零，可以推断什么？|Weak linear association can coexist with strong nonlinear structure~弱线性关联可以与强非线性结构并存|The variables are guaranteed independent~两变量必然独立|All values of Y are equal~Y 的数值都相同|The U shape means r must equal −1~U 形意味着 r 必为 −1|Pearson correlation measures linear association. Opposing slopes in a symmetric curve can cancel.~皮尔逊相关度量线性关系，对称曲线两侧的反向斜率可能相互抵消。'
    ],
    moran: [
      'What does positive spatial autocorrelation generally describe?~正空间自相关通常描述什么？|Nearby sites tend to have similar values~邻近地点的值倾向于相似|Nearby sites always have opposite values~邻近地点总呈相反值|All sites have exactly the same coordinate~所有地点坐标相同|Features cannot be neighbors~要素不可能相邻|Positive spatial autocorrelation describes similarity across neighbors as defined by a spatial weights matrix.~正空间自相关表示按权重矩阵定义的邻居之间数值较相似。',
      'On a regular grid, which pattern can favor negative spatial autocorrelation with rook adjacency?~规则网格使用共边邻接，什么模式容易产生负空间自相关？|Alternating high and low cells like a checkerboard~棋盘式高低相间|A large high cluster beside a large low cluster~大块高值聚集与低值聚集相邻|Uniform values everywhere~处处数值相同|Duplicating all cell coordinates~复制全部格点坐标|Shared sides on a checkerboard connect unlike values. A uniform field has no variance for computing Moran’s I.~棋盘的共边连接异类数值；均匀场没有计算 Moran’s I 所需的方差。',
      'Why run permutations for an observed Moran’s I?~为何对观测到的 Moran’s I 进行置换？|To compare it with a reference distribution under a specified null~将其与指定零假设下的参照分布比较|To change the observed geography~改变原始空间位置|To prove the pattern was caused by a neighbor~证明邻近点造成该模式|To remove the need for weights~使空间权重不再必要|Shuffling values across fixed locations approximates the null distribution under exchangeability and the chosen weights.~在固定位置间重排数值，在可交换性和选定权重下近似零假设分布。'
    ],
    scale: [
      'In a vertical photograph over level terrain, photo scale depends on what?~地形平坦且垂直拍摄时，像片比例尺取决于什么？|Focal length and height above ground~焦距与距地高度|Latitude and longitude only~仅经纬度|The air temperature and rainfall~气温与降水|Only the printer resolution~只有打印分辨率|Photo scale is f/H, with focal length and camera height above the ground in the same units.~像片比例尺为 f/H，焦距与相机距地高度要用同一单位。',
      'A 120 mm focal length is used at 960 m above ground. What is the photo scale?~焦距 120 毫米，距地高度 960 米，像片比例尺是多少？|1:8,000~1:8,000|1:800~1:800|1:80~1:80|1:80,000~1:80,000|Convert 960 m to 960,000 mm. Divide by 120 mm to get the denominator 8,000.~把 960 米转换为 960,000 毫米，除以 120 毫米得到比例尺分母 8,000。',
      'At photo scale 1:12,000, what level-ground distance corresponds to 25 mm on the photo?~比例尺 1:12,000 时，像片上的 25 毫米对应平坦地面上多长的距离？|300 m~300 米|30 m~30 米|3,000 m~3,000 米|48 m~48 米|25 × 12,000 = 300,000 mm, which is 300 m after conversion.~25 × 12,000 = 300,000 毫米，换算后是 300 米。'
    ],
    parallax: [
      'What is required to compare stereo displacement of one ground point?~比较同一地物点的立体位移需要什么？|Overlapping views of the same point~能看到同一点的重叠影像|Two images of unrelated terrain~两张互不关联的地形影像|Two copies of only the same exposure~同一张像片的两份副本|One printed contour label~一个打印的等高线标注|The point must be visible from different viewpoints so positions can be matched in overlapping images.~同一点必须被不同视角看到，才能在重叠影像中匹配其位置。',
      'For an ideal stereo pair, what happens to parallax if baseline doubles at fixed depth and focal length?~理想立体像对中，深度和焦距固定，基线加倍时视差如何变化？|It doubles~加倍|It halves~减半|It remains fixed~保持不变|It becomes zero~变成零|In p = fB/Z, parallax is proportional to baseline B when f and Z are fixed.~在 p = fB/Z 中，f 和 Z 固定时视差与基线 B 成正比。',
      'Two objects are at depths of 800 m and 1,000 m in the same ideal stereo pair. What is p₈₀₀ / p₁₀₀₀?~同一理想立体像对，两个物体深度为 800 米、1,000 米，视差比 p₈₀₀ / p₁₀₀₀ 等于多少？|1.25~1.25|0.80~0.80|1.00~1.00|200~200|Parallax is inversely proportional to depth, so the ratio is 1,000 ÷ 800 = 1.25.~视差与深度成反比，因此比值为 1,000 ÷ 800 = 1.25。'
    ],
    ortho: [
      'What is orthorectification intended to correct?~正射校正主要用于纠正什么？|Image displacement caused by tilt and terrain relief~倾斜与地形起伏造成的影像位移|Any cloud cover over the scene~场景上方的全部云|Changes in population density~人口密度变化|A gap in sensor recording~传感器记录缺失|Orthorectification places imagery in map geometry using camera and elevation information.~正射校正利用相机和高程信息将影像转换到地图几何中。',
      'Why does a bare-earth DEM matter when rectifying images of steep hills?~校正陡坡影像时，裸地 DEM 有什么作用？|It provides heights to model terrain displacement~提供高程以模拟地形位移|It determines the colors of vegetation~决定植被颜色|It adds missing spectral bands~补充缺失波段|It guarantees every roof is correctly located~确保每处屋顶位置无误|The same image ray intersects the map at different locations depending on the height assumed for the surface.~在不同地表高程假设下，同一条成像射线与地表相交得到的位置不同。',
      'Tall roofs remain displaced after rectification with a bare-earth DEM. Which input could help?~使用裸地 DEM 校正后，高楼屋顶仍偏移，哪项输入可能有帮助？|A surface model including building heights~包含建筑高度的地表模型|A lower image JPEG quality~更低的 JPEG 质量|An annual precipitation grid~年降水量网格|A larger label font~更大的标注字号|A surface model describes roof elevations. True ortho workflows also need to handle occluded areas and image geometry.~地表模型描述屋顶高程。真正的正射流程还需处理遮挡区和成像几何。'
    ]
  };
  function bilingual(value) {
    const [en,zh] = value.split('~');
    return {en,zh};
  }
  const questions = Object.entries(source).flatMap(([skill,rows])=>rows.map((line,index)=>{
    const [prompt,correct,...rest] = line.split('|').map(bilingual);
    const explanation = rest.pop();
    const id = skill+'-'+(index+1);
    const key = [...id].reduce((n,ch)=>((n*31)+ch.charCodeAt(0))>>>0,7) >>> 16;
    const answer = key % 4;
    rest.splice(answer,0,correct);
    const secondary = index===2 ? (root.GeoKnowledge.concepts.find(c=>c.id===skill).requires.slice(0,1)) : [];
    return {id,skill,secondary,difficulty:index+1,prompt,options:rest,answer,explanation};
  }));
  root.GeoQuestions = questions;
})(globalThis);
