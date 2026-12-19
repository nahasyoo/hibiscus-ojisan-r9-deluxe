/* 毎月のお届け一覧。新しい回（女性委員の動画など）を足すときは、episodes の配列に1件追加するだけで
   トップの最新表示・「今月のお届け」プレイヤー・「過去の動画一覧」がすべて自動で更新されます。 */
window.HP_EPISODES = {
  episodes: [
    {
      id: "001",
      label: "第1回",
      badge: "NEW",
      month: "12月号",
      title: "41市町村の風景",
      lead: "全編（約2分41秒・テーマ曲入り）と、北部・中部・南部・宮古・八重山 5つの圏域マップ＆抜粋映像。",
      href: "episodes/001/index.html",
      preview: "episodes/001/media/preview_nc.mp4",
      previewPlaces: [
        { from: 0,    to: 1.45, name: "国頭村", place: "辺戸岬" },
        { from: 1.45, to: 4.55, name: "東村",   place: "慶佐次川の河口" },
        { from: 4.55, to: 99,   name: "大宜味村", place: "喜如嘉の集落と海" }
      ],
      previewNote: "沖縄県 41市町村の風景とともに",
      poster: "episodes/001/media/poster_nc.webp",
      video: "episodes/001/media/main_nc.mp4",
      videoDuration: "約2分41秒",
      hasAudio: true,
      published: true,
      isLatestDelivery: true,
      districts: [
        {
          id: "hokubu",
          name: "北部",
          sub: "やんばるの森と美ら海（9市町村）",
          duration: "約10秒",
          thumb: "episodes/001/media/district_hokubu_nl.jpg",
          munis: ["国頭村","東村","大宜味村","今帰仁村","本部町","名護市","伊江村","伊平屋村","伊是名村"],
          src: "episodes/001/media/district_hokubu_nl.mp4"
        },
        {
          id: "chubu",
          name: "中部",
          sub: "城跡と活気あふれる街並み（11市町村）",
          duration: "約10秒",
          thumb: "episodes/001/media/district_chubu_nl.jpg",
          munis: ["宜野座村","金武町","恩納村","うるま市","沖縄市","読谷村","北中城村","中城村","北谷町","嘉手納町","宜野湾市"],
          src: "episodes/001/media/district_chubu_nl.mp4"
        },
        {
          id: "nanbu",
          name: "南部",
          sub: "県都・那覇（開催地）と祈りの大地・離島（16市町村）",
          duration: "約10秒",
          thumb: "episodes/001/media/district_nanbu_nl.jpg",
          munis: ["西原町","那覇市","豊見城市","糸満市","八重瀬町","南城市","与那原町","南風原町","浦添市","久米島町","渡嘉敷村","座間味村","粟国村","渡名喜村","北大東村","南大東村"],
          src: "episodes/001/media/district_nanbu_nl.mp4"
        },
        {
          id: "miyako",
          name: "宮古",
          sub: "宮古ブルーの海とサトウキビの大地（2市村）",
          duration: "約7秒",
          thumb: "episodes/001/media/district_miyako_nl.jpg",
          munis: ["宮古島市","多良間村"],
          src: "episodes/001/media/district_miyako_nl.jpg".replace(".jpg", ".mp4")
        },
        {
          id: "yaeyama",
          name: "八重山",
          sub: "日本最南西端の島々と亜熱帯の自然（3市町）",
          duration: "約8秒",
          thumb: "episodes/001/media/district_yaeyama_nl.jpg",
          munis: ["石垣市","竹富町","与那国町"],
          src: "episodes/001/media/district_yaeyama_nl.mp4"
        }
      ],
      districtNote: "県内41市町村を、北部・中部・南部・宮古・八重山の5つの圏域に分けています（第8次沖縄県医療計画 第3章 表2の二次医療圏に準拠。周辺離島も各圏域に含めています）。圏域抜粋は短い無音プレビュー、全編はテーマ曲付きでお楽しみいただけます。"
    }
  ],
  upcoming: [],
  upcomingNote: "毎月、沖縄の女性委員からの動画を順次お届けします",
  closing: {
    line: "この先は、11月の沖縄で会えるのを楽しみに待ってるさー！"
  }
};
