//屏蔽萝莉岛启动广告
(function() {
    const response = {
        code: 200,
        data: [],
        msg: "ad blocked"
    };
    $done({body: JSON.stringify(response)});
})();
