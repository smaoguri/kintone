(function() {
    "use strict";

    let GSI_API_URL = 'https://msearch.gsi.go.jp/address-search/AddressSearch';
    let ZIPCODE_API_URL = 'https://zipcloud.ibsnet.co.jp/api/search'; // 郵便番号APIのURL

    // CSS と JS の読み込み
    let link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.4.1/MarkerCluster.Default.css';
    document.head.appendChild(link);

    let script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.4.1/leaflet.markercluster.js';
    document.head.appendChild(script);

    let events = [
        'app.record.create.show',
        'app.record.edit.show',
        'app.record.detail.show'
    ];

    kintone.events.on(events, function(event) {
        if (document.getElementById('map')) {
            return;
        }

        // マップと検索ボックスの初期化
        let mapElement = document.createElement('div');
        mapElement.id = 'map';
        mapElement.style.height = '500px';
        mapElement.style.width = '100%';
        let spaceElement = kintone.app.record.getSpaceElement('map');

        // 検索ボックスを先に配置
        let searchBox = document.createElement('input');
        searchBox.type = 'text';
        searchBox.id = 'searchBox';
        searchBox.placeholder = '住所または郵便番号(ハイフンなし)';
        searchBox.className = 'kintoneplugin-input-text';
        searchBox.style.border = '1px solid #dcdcdc';
        searchBox.style.borderRadius = '3px';
        searchBox.style.padding = '6px 12px';
        searchBox.style.width = '300px'; // 幅を300pxに設定
        searchBox.style.marginBottom = '10px';
        spaceElement.appendChild(searchBox);

        let radiusBox = document.createElement('input');
        radiusBox.type = 'number';
        radiusBox.placeholder = '半径(km)';
        radiusBox.className = 'kintoneplugin-input-text';
        radiusBox.style.border = '1px solid #dcdcdc';
        radiusBox.style.borderRadius = '3px';
        radiusBox.style.padding = '6px 12px';
        radiusBox.style.marginBottom = '10px';
        spaceElement.appendChild(radiusBox);
        
        let contractCheckbox = document.createElement('input');
        contractCheckbox.type = 'checkbox';
        contractCheckbox.id = 'contractCheckbox';
        contractCheckbox.style.marginRight = '5px';
        contractCheckbox.style.marginLeft = '5px';              
        let contractLabel = document.createElement('label');
        contractLabel.innerText = '契約OK';
        contractLabel.setAttribute('for', 'contractCheckbox');
        contractLabel.style.marginRight = '20px';
        spaceElement.appendChild(contractCheckbox);
        spaceElement.appendChild(contractLabel);
        
        let faxCheckbox = document.createElement('input');
        faxCheckbox.type = 'checkbox';
        faxCheckbox.id = 'faxCheckbox';
        faxCheckbox.style.marginRight = '5px';
        let faxLabel = document.createElement('label');
        faxLabel.innerText = 'FAXOK';
        faxLabel.setAttribute('for', 'faxCheckbox');
        faxLabel.style.marginRight = '20px';
        spaceElement.appendChild(faxCheckbox);
        spaceElement.appendChild(faxLabel);
        
        let noContractCheckbox = document.createElement('input');
        noContractCheckbox.type = 'checkbox';
        noContractCheckbox.id = 'noContractCheckbox';
        noContractCheckbox.style.marginRight = '5px';
        let noContractLabel = document.createElement('label');
        noContractLabel.innerText = '未契約';
        noContractLabel.setAttribute('for', 'noContractCheckbox');
        noContractLabel.style.marginRight = '20px';
        spaceElement.appendChild(noContractCheckbox);
        spaceElement.appendChild(noContractLabel);      
        
        let boshushokushuCheckbox = document.createElement('input');
        boshushokushuCheckbox.type = 'checkbox';
        boshushokushuCheckbox.id = 'boshushokushuCheckbox';
        boshushokushuCheckbox.style.marginRight = '5px';
        let boshushokushuLabel = document.createElement('label');
        boshushokushuLabel.innerText = '募集職種あり';
        boshushokushuLabel.setAttribute('for', 'boshushokushu');
        boshushokushuLabel.style.marginRight = '20px';
        spaceElement.appendChild(boshushokushuCheckbox);
        spaceElement.appendChild(boshushokushuLabel);        

        let searchButton = document.createElement('button');
        searchButton.innerText = '検索';
        searchButton.className = 'kintoneplugin-button-dialog-ok';
        searchButton.style.border = '1px solid #0062ff';
        searchButton.style.backgroundColor = '#0062ff';
        searchButton.style.color = '#ffffff';
        searchButton.style.borderRadius = '3px';
        searchButton.style.padding = '6px 12px';
        searchButton.style.cursor = 'pointer';
        searchButton.style.marginRight = '10px';
        searchButton.addEventListener('mouseover', function() {
            searchButton.style.backgroundColor = '#004bbf';
        });
        searchButton.addEventListener('mouseout', function() {
            searchButton.style.backgroundColor = '#0062ff';
        });
        spaceElement.appendChild(searchButton);
      
        let clearButton = document.createElement('button');
        clearButton.innerText = 'クリア';
        clearButton.className = 'kintoneplugin-button-normal';
        clearButton.style.border = '1px solid #dcdcdc';
        clearButton.style.backgroundColor = '#ffffff';
        clearButton.style.color = '#000000';
        clearButton.style.borderRadius = '3px';
        clearButton.style.padding = '6px 12px';
        clearButton.style.cursor = 'pointer';
        clearButton.style.marginRight = '10px';
        clearButton.addEventListener('mouseover', function() {
            clearButton.style.backgroundColor = '#f1f1f1';
        });
        clearButton.addEventListener('mouseout', function() {
            clearButton.style.backgroundColor = '#ffffff';
        });
        spaceElement.appendChild(clearButton);
  
        let resultCount = document.createElement('div');
        resultCount.id = 'resultCount';
        resultCount.style.display = 'inline-block';
        spaceElement.appendChild(resultCount);

        let recordListElement = document.createElement('div');
        recordListElement.id = 'recordList';
        spaceElement.appendChild(recordListElement);

        spaceElement.appendChild(mapElement);

        // カスタムアイコンの定義
        let blueIcon = L.icon({
            iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/PIN.png?hash=301E2&w=100&id=3189&.png',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32],
        });
        let redIcon = L.icon({
            iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/PIN2.png?hash=036A9&w=100&id=3190&.png',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32],
        });

        let map, markers, searchMarker, currentCenterLatLng, radiusCircle;

        // マップの初期化関数
        function initializeMap() {
            // 大阪府の中心地の緯度経度: 34.6937, 135.5022
            map = L.map('map').setView([34.6937, 135.5022], 13);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);
}

        initializeMap();

        let blueCircleStyle = {
              color: 'blue',
              weight: 1,
              opacity: 0.5,
              fillOpacity: 0.2
          };

        searchButton.addEventListener('click', async function() {
            var address = searchBox.value;
            var radius = parseFloat(radiusBox.value);
            var isContractChecked = contractCheckbox.checked;
            var isFaxChecked = faxCheckbox.checked;
            var isNoContractChecked = noContractCheckbox.checked;
            var isBoshushokushuChecked = boshushokushuCheckbox.checked;
            

     // 住所と半径が未入力でも、募集職種チェックボックスがオンならフィルタリング
      if (!address && isNaN(radius) && (isContractChecked || isFaxChecked || isBoshushokushuChecked || isNoContractChecked)) {
          clearMap();
          filterMarkersByConditions(isContractChecked, isFaxChecked,  isBoshushokushuChecked, isNoContractChecked);
          return;
      }
    
    // 住所が未入力の場合、全ての事業所を表示
    if (!address) {
        clearMap();
        displayAllRecords();
        return;
    }
    if (isNaN(radius)) {
        alert("有効な半径を入力してください。");
        return;
    }

    try {
        clearMap();

        var currentCenterLatLng;
        if (/^\d{7}$/.test(address)) {
            const addressFromPostalCode = await getAddressFromPostalCode(address);
            currentCenterLatLng = await geocodeAddress(addressFromPostalCode);
        } else {
            currentCenterLatLng = await geocodeAddress(address);
        }

        filterMarkersByRadius(currentCenterLatLng, radius, isContractChecked, isFaxChecked,  isBoshushokushuChecked, isNoContractChecked);
        adjustMapZoom(currentCenterLatLng, radius);
        addSearchMarker(currentCenterLatLng, radius);
    } catch (error) {
        alert('住所の検索に失敗しました。');
        console.error(error);
    }
});
function filterMarkersByConditions(isContractChecked, isFaxChecked,  isBoshushokushuChecked, isNoContractChecked) {
    const targetAppId = 31;

    fetchAllRecords(targetAppId).then(function(records) {
        if (records.length === 0) {
            console.warn("事業所が見つかりませんでした。");
            return;
        }

        markers = L.markerClusterGroup();
        recordListElement.innerHTML = '';

        records.forEach(function(record) {
            var lat = parseFloat(record['緯度'].value);
            var lng = parseFloat(record['経度'].value);
            var contractStatus = record['契約状況'].value;
            var faxStatus = record['FAX状況'].value;
            // テーブル「募集要項」内の「募集職種」フィールドにアクセス
            var boshushokushuValue = null;
            if (record['募集要項'] && record['募集要項'].value.length > 0) {
                // テーブルの行をループして「募集職種」フィールドの値を確認
                for (var i = 0; i < record['募集要項'].value.length; i++) {
                    var row = record['募集要項'].value[i];
                    if (row.value['募集職種'] && row.value['募集職種'].value) {
                        var currentValue = row.value['募集職種'].value;
                        // 空白でない場合にboshushokushuValueを設定
                        if (currentValue.trim() !== "") {
                            boshushokushuValue = currentValue;
                            break; // 空白でない値が見つかったらループを終了
                        }
                    }
                }
            }
            
                    if (boshushokushuValue) {
                        console.log("空白以外の募集職種の値:", boshushokushuValue);
                    } else {
                        console.log("募集職種が空白または未設定です");
                    }                    

                    if (!isNaN(lat) && !isNaN(lng)) {
                        // チェックボックス条件に一致するレコードのみ表示
                        if (
                            (isContractChecked && contractStatus === 'OK') ||
                            (isFaxChecked && faxStatus === 'OK') ||
                            (isNoContractChecked && (!contractStatus || contractStatus !== 'OK'))||
                            (isBoshushokushuChecked && boshushokushuValue !== null && boshushokushuValue !== "")
                        ) {
                            var markerIcon;
                            if (contractStatus === 'OK') {
                                markerIcon = L.icon({
                                    iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/PIN2.png?hash=036A9&w=100&id=3190&.png',
                                    iconSize: [32, 32],
                                    iconAnchor: [16, 32],
                                    popupAnchor: [0, -32]
                                });
                            } else if (faxStatus === 'OK') {
                                markerIcon = L.icon({
                                    iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/kkrn_icon_pin_5.png?hash=B1988&w=100&id=7725&.png',
                                    iconSize: [32, 32],
                                    iconAnchor: [16, 32],
                                    popupAnchor: [0, -32]
                                });
                            } else {
                                markerIcon = L.icon({
                                    iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/kkrn_icon_pin_3.png?hash=8C40D&w=100&id=7727&.png',
                                    iconSize: [32, 32],
                                    iconAnchor: [16, 32],
                                    popupAnchor: [0, -32]
                                });
                            }

                            var marker = L.marker([lat, lng], { icon: markerIcon });
                            marker.bindPopup(
                                `<b>${record['事業所名'].value}</b><br>` +
                                `<a href="/k/${targetAppId}/show#record=${record.$id.value}" target="_blank">詳細を見る</a>`
                            );
                            markers.addLayer(marker);
                        }
                    }
                });

                if (markers.getLayers().length > 0) {
                    map.addLayer(markers);
                    adjustMapZoom(markers.getBounds());
                    resultCount.textContent = `表示されている事業所数: ${markers.getLayers().length}`;
                } else {
                    resultCount.textContent = '条件に一致する事業所がありません。';
                }
            });
        }

        clearButton.addEventListener('click', function() {
            clearMap();
            searchBox.value = '';
            radiusBox.value = '';
            contractCheckbox.checked = false;
            faxCheckbox.checked = false;
            noContractCheckbox.checked = false;
            boshushokushuCheckbox.checked = false;                
            resultCount.textContent = '';
            recordListElement.innerHTML = '';
        });

        function geocodeAddress(address) {
            const GSI_API_URL = 'https://msearch.gsi.go.jp/address-search/AddressSearch';
            const timestamp = new Date().getTime();
            const url = `${GSI_API_URL}?q=${encodeURIComponent(address)}&_=${timestamp}`;

            return kintone.proxy(url, 'GET', {}, {})
                .then(response => {
                    const body = JSON.parse(response[0]);

                    if (body.length > 0) {
                        const bestMatch = body[0];
                        const coordinates = bestMatch.geometry.coordinates;

                        return L.latLng(coordinates[1], coordinates[0]);
                    } else {
                        throw new Error('住所が見つかりませんでした。');
                    }
                }).catch(error => {
                    console.error('Geocoding Error:', error);
                    throw error;
                });
        }

        async function getAddressFromPostalCode(postalCode) {
            const POSTAL_API_URL = `https://zipcloud.ibsnet.co.jp/api/search?zipcode=${postalCode}`;

            try {
                const response = await fetch(POSTAL_API_URL);
                const data = await response.json();

                if (data.results && data.results.length > 0) {
const result = data.results[0];
                    const address = `${result.address1}${result.address2}${result.address3}`;
                    return address;
                } else {
                    throw new Error('郵便番号に対応する住所が見つかりませんでした。');
                }
            } catch (error) {
                console.error('郵便番号検索エラー:', error);
                throw error;
            }
        }

    // キャッシュを使用してデータを取得する関数
    async function fetchDataWithCache(appId, query = '') {
        const cacheKey = `kintone-app-${appId}-${query}`;
        const now = new Date().getTime();
        const twelveHoursInMs = 12 * 60 * 60 * 1000;
        try {
            const cachedData = localStorage.getItem(cacheKey);
            if (cachedData) {
                const { timestamp, data } = JSON.parse(cachedData);
                if (now - timestamp < twelveHoursInMs) {
                    console.log('Using cached data from localStorage');
                    return data;
                }
            }
            console.log('Fetching fresh data');
            const freshData = await fetchAllRecords(appId, query);
            try {
                localStorage.setItem(cacheKey, JSON.stringify({
                    timestamp: now,
                    data: freshData
                }));
            } catch (e) {
                console.warn('Failed to save data to localStorage:', e);
                if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
                    clearOldCache();
                    try {
                        localStorage.setItem(cacheKey, JSON.stringify({
                            timestamp: now,
                            data: freshData
                        }));
                    } catch (retryError) {
                        console.error('Failed to save data after clearing old cache:', retryError);
                    }
                }
            }
            return freshData;
        } catch (error) {
            console.error('Error in fetchDataWithCache:', error);
            throw error;
        }
    }

    // 古いキャッシュを削除する関数
    function clearOldCache() {
        const now = new Date().getTime();
        const twelveHoursInMs = 12 * 60 * 60 * 1000;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('kintone-app-')) {
                try {
                    const item = JSON.parse(localStorage.getItem(key));
                    if (now - item.timestamp >= twelveHoursInMs) {
                        localStorage.removeItem(key);
                    }
                } catch (e) {
                    console.warn('Error parsing localStorage item:', e);
                }
            }
        }
    }

    // fetchAllRecords関数を更新（エラーハンドリングを強化）
    async function fetchAllRecords(appId, query = '') {
        const records = [];
        let cursor = null;
        try {
            cursor = await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'POST', {
                app: appId,
                query: query
            });
            while (cursor.id) {
                const resp = await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'GET', {
                    id: cursor.id
                });
                records.push(...resp.records);
                if (!resp.next) break;
            }
            return records;
        } catch (error) {
            console.error('Error fetching records:', error);
            throw error;
        } finally {
            if (cursor && cursor.id) {
                try {
                    await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'DELETE', { id: cursor.id });
                } catch (deleteError) {
                    console.warn('Error deleting cursor:', deleteError);
                }
            }
        }
    }

    // displayAllRecords関数を更新してキャッシュを使用
    function displayAllRecords() {
        const targetAppId = 31;

        fetchDataWithCache(targetAppId).then(function(records) {
            if (records.length === 0) {
                console.warn("事業所が見つかりませんでした。");
                return;
            }

                markers = L.markerClusterGroup();
                recordListElement.innerHTML = '';

                records.forEach(function(record) {
                    var lat = parseFloat(record['緯度'].value);
                    var lng = parseFloat(record['経度'].value);

                    if (!isNaN(lat) && !isNaN(lng)) {
                        var markerIcon;
                        var faxStatus = record['FAX状況'].value;
                        var contractStatus = record['契約状況'].value;
                        // 募集要項テーブルの募集職種フィールドを確認
                        var boshushokushuExists = false;
                        if (isBoshushokushuChecked && record['募集要項'] && record['募集要項'].value.length > 0) {
                            record['募集要項'].value.forEach(function(row) {
                                var boshushokushuValue = row.value['募集職種'].value;
                                if (boshushokushuValue !== null && boshushokushuValue !== "") {
                                    boshushokushuExists = true;
                                    return; // 値が存在する場合、ループを終了
                                }
                            });
                        }
                        if (contractStatus === 'OK') {
                            markerIcon = L.icon({ iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/PIN2.png?hash=036A9&w=100&id=3190&.png', iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -32] });
                        } else if (faxStatus === 'OK') {
                            markerIcon = L.icon({ iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/kkrn_icon_pin_5.png?hash=B1988&w=100&id=7725&.png', iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -32] });
                        } else {
                            markerIcon = L.icon({ iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/kkrn_icon_pin_3.png?hash=8C40D&w=100&id=7727&.png', iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -32] });
                        }

                        var marker = L.marker([lat, lng], { icon: markerIcon });
                        marker.bindPopup(
                            `<b>${record['事業所名'].value}</b><br>` +
                            `<a href="/k/${targetAppId}/show#record=${record.$id.value}" target="_blank">詳細を見る</a>`
                        );
                        markers.addLayer(marker);
                    }
                });

                if (markers.getLayers().length > 0) {
                    map.addLayer(markers);
                    adjustMapZoom(markers.getBounds());
                    resultCount.textContent = `表示されている事業所数: ${markers.getLayers().length}`;
                }
            });
        }

  // filterMarkersByRadius関数を更新してキャッシュを使用
    function filterMarkersByRadius(centerLatLng, radius, isContractChecked, isFaxChecked, isBoshushokushuChecked, isNoContractChecked) {
           markers = L.markerClusterGroup();
            recordListElement.innerHTML = '';
    
            // CSSをインラインで追加
            var style = document.createElement('style');
            style.innerHTML = `
                .record-table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .record-table th, .record-table td {
                    padding: 10px;
                    border: 1px solid #ccc;
                    text-align: left;
                }
                .record-table th {
                    background-color: #e9f3fb;
                }
                .record-link {
                    color: #007bff;
                    text-decoration: none;
                }
                .record-link:hover {
                    text-decoration: underline;
                }
            `;
    document.head.appendChild(style);

        fetchDataWithCache(31).then(function(records) {
            var filteredRecords = [];
            
        records.forEach(function(record) {
            var lat = parseFloat(record['緯度'].value);
            var lng = parseFloat(record['経度'].value);

            if (!isNaN(lat) && !isNaN(lng)) {
                var recordLatLng = L.latLng(lat, lng);
                var distance = centerLatLng.distanceTo(recordLatLng) / 1000;

                if (distance <= radius) {
                    var faxStatus = record['FAX状況'].value;
                    var contractStatus = record['契約状況'].value;
                    var displayMarker = false;

                    // 募集職種テーブルの存在確認と募集職種の確認
                    var hasRecruitmentPosition = false;
                    if (record['募集要項'] && record['募集要項'].value && record['募集要項'].value.length > 0) {
                        hasRecruitmentPosition = record['募集要項'].value.some(function(row) {
                            return row.value['募集職種'] && row.value['募集職種'].value.trim() !== "";
                        });
                    }

                    // チェックボックスの状態に応じて表示するかどうかを決定
                    displayMarker = (isContractChecked && contractStatus === 'OK') ||
                                    (isFaxChecked && faxStatus === 'OK') ||
                                    (isNoContractChecked && (!contractStatus || contractStatus !== 'OK')) ||
                                    (isBoshushokushuChecked && hasRecruitmentPosition) ||
                                    (!isContractChecked && !isFaxChecked && !isNoContractChecked && !isBoshushokushuChecked);

                    if (displayMarker) {
                        var markerIcon = getMarkerIcon(contractStatus, faxStatus);

                        var marker = L.marker([lat, lng], { icon: markerIcon });
                        marker.bindPopup(
                            `<b>${record['事業所名'].value}</b><br>` +
                            `<a href="/k/${31}/show#record=${record.$id.value}" target="_blank">詳細を見る</a>`
                        );
                        markers.addLayer(marker);
                        filteredRecords.push({
                            name: record['事業所名'].value,
                            distance: distance.toFixed(2),
                            url: `/k/${31}/show#record=${record.$id.value}`
                        });
                    }
                }
            }
        });

                // 表示するレコードを距離の近い順にソートし、上位15件を取得
                filteredRecords.sort((a, b) => a.distance - b.distance);
                var topRecords = filteredRecords.slice(0, 15);
        
                var recordListHTML = '<table class="record-table">';
                recordListHTML += '<thead><tr><th>事業所名</th><th>距離</th><th>URL</th></tr></thead>';
                recordListHTML += '<tbody>';
        
                topRecords.forEach(function(record) {
                    recordListHTML += `
                        <tr>
                            <td>${record.name}</td>
                            <td>${record.distance} km</td>
                            <td><a href="${record.url}" target="_blank" class="record-link">レコードを見る</a></td>
                        </tr>
                    `;
                });
        
                recordListHTML += '</tbody></table>';
                recordListElement.innerHTML = recordListHTML;
        
                if (markers.getLayers().length > 0) {
                    map.addLayer(markers);
                    adjustMapZoom(markers.getBounds());
                    resultCount.textContent = `半径内の事業所数: ${filteredRecords.length}`;
                } else {
                    resultCount.textContent = '半径内に事業所はありません。';
                }
            });
        }
        
        // マーカーアイコンを取得する関数
        function getMarkerIcon(contractStatus, faxStatus) {
            if (contractStatus === 'OK') {
                return L.icon({ 
                    iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/PIN2.png?hash=036A9&w=100&id=3190&.png', 
                    iconSize: [32, 32], 
                    iconAnchor: [16, 32], 
                    popupAnchor: [0, -32] 
                });
            } else if (faxStatus === 'OK') {
                return L.icon({ 
                    iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/kkrn_icon_pin_5.png?hash=B1988&w=100&id=7725&.png', 
                    iconSize: [32, 32], 
                    iconAnchor: [16, 32], 
                    popupAnchor: [0, -32] 
                });
            } else {
                return L.icon({ 
                    iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/kkrn_icon_pin_3.png?hash=8C40D&w=100&id=7727&.png', 
                    iconSize: [32, 32], 
                    iconAnchor: [16, 32], 
                    popupAnchor: [0, -32] 
                });
            }
        }
        
                function adjustMapZoom(bounds) {
                    if (bounds instanceof L.LatLngBounds) {
                        map.fitBounds(bounds);
                    }
                    if (radiusCircle) {
                        map.removeLayer(radiusCircle);
                    }
                    radiusCircle = L.circle(map.getCenter(), {
                        radius: currentRadius * 1000,
                        ...blueCircleStyle
                    }).addTo(map);
                }


                function adjustMapZoom(latlng, radius) {
                    if (latlng instanceof L.LatLng) {
                        map.setView(latlng, 12);
                    } else if (latlng instanceof L.LatLngBounds) {
                        map.fitBounds(latlng);
                    }
                    if (radius) {
                        radiusCircle = L.circle(latlng, {
                            radius: radius * 1000,
                            ...blueCircleStyle
                        }).addTo(map);
                    }
                }
     

        function addSearchMarker(latlng, radius) {
            searchMarker = L.marker(latlng, {
                icon: L.icon({
                    iconUrl: 'https://jobcrea.cybozu.com/k/api/space/blob/download.do/-/PIN.png?hash=301E2&w=100&id=3189&.png',
                    iconSize: [32, 32],
                    iconAnchor: [16, 32],
                    popupAnchor: [0, -32],
                }),
                draggable: true
            }).addTo(map);
            searchMarker.bindPopup(`<b>検索地点</b><br>半径: ${radius} km`);
            searchMarker.on('dragend', function(event) {
                var newLatLng = event.target.getLatLng();
                clearMap();
                        filterMarkersByRadius(newLatLng, radius, contractCheckbox.checked, faxCheckbox.checked, noContractCheckbox.checked);
                adjustMapZoom(newLatLng);
                addSearchMarker(newLatLng, radius);
            });
        }

             function clearMap() {
                    if (markers) {
                        map.removeLayer(markers);
                    }
                    if (radiusCircle) {
                        map.removeLayer(radiusCircle);
                    }
                    if (searchMarker) {
                        map.removeLayer(searchMarker);
                    }
                    recordListElement.innerHTML = '';
                    resultCount.textContent = '';
        }
    });

    // 郵便番号フィールドが変更された際に、検索ボックスに数字部分をセット
    kintone.events.on(['app.record.create.change.郵便番号', 'app.record.edit.change.郵便番号'], function(event) {
        let record = event.record;
        let zipcode = record['郵便番号'].value;

        // 数字部分のみを抽出
        let numericZipcode = zipcode ? zipcode.replace(/\D/g, '') : '';

        // 既存の検索ボックスに値をセット
        let searchBox = document.getElementById('searchBox');
        if (searchBox && numericZipcode.length > 0) {
            searchBox.value = numericZipcode;
        }

        return event;
    });

})();

(function() {
    "use strict";

    // フィールドコードの指定
    var zipcodeFieldCode = '郵便番号';  // 郵便番号フィールドのフィールドコード
    var searchBoxId = 'searchBox'; // 既存の検索ボックスのID

    // 郵便番号が変更された際に住所検索ボックスに値をセットする関数
    function setAddressSearchBox(event) {
        var record = event.record;
        var zipcode = record[zipcodeFieldCode].value;

        // 数字部分のみを抽出
        var numericZipcode = zipcode ? zipcode.replace(/\D/g, '') : '';

        // 既存の検索ボックスに値をセット
        var searchBox = document.getElementById(searchBoxId);
        if (searchBox && numericZipcode.length > 0) {
            searchBox.value = numericZipcode;
        }

        return event;
    }

    // 郵便番号フィールドの変更時にイベントをトリガー
    kintone.events.on([
        'app.record.create.change.' + zipcodeFieldCode,
        'app.record.edit.change.' + zipcodeFieldCode
    ], setAddressSearchBox);

})();