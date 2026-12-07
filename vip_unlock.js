//解锁VIP
try {
    var b = JSON.parse($response.body);
    if (b.userinfo) {
        b.userinfo.vip = 1;
        b.userinfo.vipend = '2099-12-31';
        b.userinfo.vipenddate = '2099-12-31';
        b.userinfo.vipdays = '36500';
        b.userinfo.diamonds = '9999';
        b.userinfo.money = '999999';
        b.userinfo.points = '9999';
        b.vip = 1;
    }
    $done({body: JSON.stringify(b)});
} catch(e) {
    $done({});
}
