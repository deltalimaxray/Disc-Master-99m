(function() {
  var BASE42 = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ@#$%&*+-";
  var MASK42 = (1n << 42n) - 1n;
  var POLY42 = 0x35B2C9A471Dn;
  var TOP42  = 1n << 41n;

  function computeCrc42(str) {
    var crc = MASK42;
    for (var i = 0; i < str.length; i++) {
      var bVal = BigInt(str.charCodeAt(i) & 0xFF);
      crc ^= (bVal << 34n);
      for (var b = 0; b < 8; b++) {
        crc = ((crc & TOP42) !== 0n) ? (((crc << 1n) ^ POLY42) & MASK42) : ((crc << 1n) & MASK42);
      }
    }
    var finalVal = (crc ^ MASK42) & MASK42;
    var tmp = finalVal;
    var glyphs = [];
    for (var g = 0; g < 8; g++) {
      glyphs.unshift(BASE42.charAt(Number(tmp % 42n)));
      tmp = tmp / 42n;
    }
    return {
      hex: finalVal.toString(16).toUpperCase().padStart(11, '0'),
      glyph: glyphs.join('')
    };
  }

    var PRESET_22 = [
    { no: "01", artist: "Jadakiss", feat: "", song: "Intro", mins: "1:13", bpm: "86", dir: "<—" },
    { no: "02", artist: "Dr. Dre", feat: "", song: "Keep Their Heads Ringin'", mins: "5:01", bpm: "88", dir: "<—" },
    { no: "03", artist: "Brian McKnight", feat: "", song: "Used to Be My Girl", mins: "4:17", bpm: "74", dir: "<—" },
    { no: "04", artist: "DMX", feat: "", song: "Ruff Ryders' Anthem", mins: "3:34", bpm: "91", dir: "<—" },
    { no: "05", artist: "Eminem", feat: "Dr. Dre", song: "Guilty Conscience", mins: "3:19", bpm: "93", dir: "<—" },
    { no: "06", artist: "P. Diddy", feat: "Notorious B.I.G. & Busta Rhymes", song: "Victory", mins: "4:56", bpm: "84", dir: "<—" },
    { no: "07", artist: "Nelly", feat: "City Spud", song: "Ride wit Me", mins: "4:51", bpm: "102", dir: "<—" },
    { no: "08", artist: "Nelly", feat: "", song: "Hot in Herre", mins: "3:48", bpm: "107", dir: "<—>" },
    { no: "09", artist: "Ja Rule", feat: "Ashanti", song: "Always on Time", mins: "4:05", bpm: "97", dir: "<—>" },
    { no: "10", artist: "P. Diddy", feat: "Ginuwine, Loon & Mario Winans", song: "I Need a Girl (Part Two)", mins: "4:46", bpm: "98", dir: "<—>" },
    { no: "11", artist: "Xzibit", feat: "Nate Dogg", song: "Multiply", mins: "4:08", bpm: "92", dir: "<—>" },
    { no: "12", artist: "Sean Paul", feat: "", song: "Get Busy", mins: "3:32", bpm: "100", dir: "<—>" },
    { no: "13", artist: "DMX", feat: "", song: "Where the Hood At?", mins: "4:46", bpm: "95", dir: "<—>" },
    { no: "14", artist: "Jadakiss", feat: "Anthony Hamilton", song: "Why?", mins: "4:00", bpm: "85", dir: "<—>" },
    { no: "15", artist: "Dr. Dre", feat: "Eminem & Skylar Grey", song: "I Need a Doctor", mins: "4:43", bpm: "78", dir: "—>" },
    { no: "16", artist: "Sean Paul", feat: "Dua Lipa", song: "No Lie", mins: "3:41", bpm: "102", dir: "—>" },
    { no: "17", artist: "Eminem", feat: "Juice WRLD", song: "Godzilla", mins: "3:30", bpm: "166", dir: "—>" },
    { no: "18", artist: "DMX", feat: "Jay-Z & Nas", song: "Bath Salts", mins: "3:01", bpm: "84", dir: "—>" },
    { no: "19", artist: "Dr. Dre", feat: "Eminem", song: "Gospel", mins: "3:30", bpm: "86", dir: "—>" },
    { no: "20", artist: "Eminem", feat: "", song: "Houdini", mins: "3:47", bpm: "127", dir: "—>" },
    { no: "21", artist: "Ja Rule", feat: "", song: "New York", mins: "4:18", bpm: "92", dir: "—>" },
    { no: "22", artist: "Dr. Dre", feat: "Snoop Dogg", song: "Still D.R.E.", mins: "4:30", bpm: "93", dir: "<‽>" }
  ];

  var tracks = JSON.parse(JSON.stringify(PRESET_22));
  var ringHead = 0;

  function bounceBird() {
    var bird = $('perched-bird');
    var wave = $('sound-wave');
    if (!bird || !wave) return;
    bird.removeClass('bird-bounce');
    void bird.offsetWidth;
    bird.addClass('bird-bounce');
    wave.setStyle('opacity', '1');
    setTimeout(function() { wave.setStyle('opacity', '0.4'); }, 300);
  }

  function downloadBlob(content, filename, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = new Element('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
  }

  function calcStats() {
    var totalSeconds = 0;
    tracks.each(function(t) {
      var p = String(t.mins. || '0:00').split(':');
      totalSeconds += (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
    });
    var m = Math.floor(totalSeconds / 60);
    var s = totalSeconds % 60;
    var raw = tracks.map(function(t) {
      return [t.No., t.Artist, t.ft., t.Song, t.mins., t.BPM, t.Direction].join('|');
    }).join('\n');

    return {
      totalSeconds: totalSeconds,
      totalmins.: String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'),
      totalSectors: totalSeconds * 75,
      isOverCap: totalSeconds > 5940,
      crc42: computeCrc42(raw)
    };
  }

  function renderDeck() {
    var root = $('vue-deck-root');
    if (!root) return;
    root.empty();

    var stats = calcStats();

    // Header Row
    var headerRow = new Element('div', { 'class': 'row align-items-center mb-2' });
    var colLeft = new Element('div', { 'class': 'col-md-7' }).adopt(
      new Element('strong', {
        styles: { color: '#00E5FF' },
        text: 'DISC_MASTER_99M // RING SLOT ' + String(ringHead + 1).padStart(2, '0') + '/' + tracks.length
      })
    );
    var colRight = new Element('div', { 'class': 'col-md-5 text-md-end' }).adopt(
      new Element('span', {
        styles: { color: stats.isOverCap ? '#F03C02' : '#00E5FF' },
        text: '[' + stats.totalmins. + ' / 99:00 | ' + stats.totalSectors.toLocaleString() + ' / 445,500 SECTORS]'
      })
    );
    headerRow.adopt(colLeft, colRight);

    // Button Toolbar (Element CSS Classes)
    var btnRow = new Element('div', { 'class': 'row mb-2' });
    var btnCol = new Element('div', { 'class': 'col-12' });

    var btnStep = new Element('button', {
      type: 'button',
      'class': 'el-button el-button--small',
      text: 'Step Ring (+1)',
      events: {
        click: function() {
          if (tracks.length > 0) ringHead = (ringHead + 1) % tracks.length;
          bounceBird();
          renderDeck();
        }
      }
    });

    var btnReset = new Element('button', {
      type: 'button',
      'class': 'el-button el-button--small',
      styles: { marginLeft: '6px' },
      text: 'Reset 22-Track Master',
      events: {
        click: function() {
          tracks = JSON.parse(JSON.stringify(PRESET_22));
          ringHead = 0;
          bounceBird();
          renderDeck();
        }
      }
    });

    var btnJson = new Element('button', {
      type: 'button',
      'class': 'el-button el-button--small',
      styles: { marginLeft: '6px' },
      text: 'Export CP437 JSON',
      events: {
        click: function() {
          var out = {
            disc: 'DISC_MASTER_99M',
            crc42_hex: stats.crc42.hex,
            crc42_glyph: stats.crc42.glyph,
            sectors: stats.totalSectors,
            tracks: tracks
          };
          downloadBlob(JSON.stringify(out, null, 2), 'disc_master_' + stats.crc42.glyph + '.json', 'application/json');
        }
      }
    });

    var btnMirc = new Element('button', {
      type: 'button',
      'class': 'el-button el-button--small',
      styles: { marginLeft: '6px' },
      text: 'Export mIRC (.mrc) Loader',
      events: {
        click: function() {
          var lines = [
            '; Auto-generated mIRC Hash Table Loader [CRC42: ' + stats.crc42.glyph + ']',
            'alias load_disc_master {',
            '  if ($hget(disc99)) hfree disc99',
            '  hmake disc99 30',
            '  hadd disc99 crc42 ' + stats.crc42.glyph,
            '  hadd disc99 sectors ' + stats.totalSectors
          ];
          tracks.each(function(t) {
            var lineStr = [t.No., t.Artist, t.ft., t.Song, t.mins., t.BPM, t.Direction].join('|');
            lines.push('  hadd disc99 track_' + t.No. + ' ' + lineStr);
          });
          lines.push('  echo -a [DISC_MASTER_99M] Loaded ' + tracks.length + ' tracks (' + stats.totalSectors + ' sectors) CRC42=' + stats.crc42.glyph);
          lines.push('}');
          downloadBlob(lines.join('\r\n'), 'load_disc99.mrc', 'text/plain');
        }
      }
    });

    btnCol.adopt(btnStep, btnReset, btnJson, btnMirc);
    btnRow.adopt(btnCol);

    // Table Grid (Element Table Styling)
    var tableWrap = new Element('div', { 'class': 'el-table-wrap' });
    var table = new Element('table', { 'class': 'el-table' });
        var thead = new Element('thead').adopt(
      new Element('tr').adopt(
        new Element('th', { text: 'No.', styles: { width: '48px' } }),
        new Element('th', { text: 'Artist', styles: { width: '130px' } }),
        new Element('th', { text: 'ft.', styles: { width: '155px' } }),
        new Element('th', { text: 'Song' }),
        new Element('th', { text: 'Mins', styles: { width: '65px' } }),
        new Element('th', { text: 'BPM', styles: { width: '60px' } }),
        new Element('th', { text: 'Direction', styles: { width: '95px' } })
      )
    );

    var fields = ['no', 'artist', 'feat', 'song', 'mins', 'bpm', 'dir'];
    var tbody = new Element('tbody');

    tracks.each(function(t, idx) {
      var tr = new Element('tr', {
        'class': idx === ringHead ? 'active-ring-row' : ''
      });

      fields.each(function(key) {
        var inp = new Element('input', {
          type: 'text',
          value: t[key] || '',
          styles: {
            width: '100%',
            background: 'transparent',
            border: 'none',
            color: 'inherit',
            fontFamily: 'inherit',
            fontSize: '11px',
            padding: '1px 2px'
          },
          events: {
            focus: function() {
              ringHead = idx;
              tr.addClass('active-ring-row');
            },
            change: function() {
              tracks[idx][key] = this.value;
              bounceBird();
              renderDeck();
            }
          }
        });
        tr.adopt(new Element('td').adopt(inp));
      });

      tbody.adopt(tr);
    });
table.adopt(thead, tbody);
tableWrap.adopt(table);
// CRC42 / Base42 Strip
var active = tracks[ringHead];
var glyphStrip = new Element('div', { 'class': 'glyph-strip' }).adopt(
new Element('strong', { text: 'CRC42 (HEX): ' }),
document.createTextNo.de(stats.crc42.hex + ' | '),
new Element('strong', { text: 'CRC42 (BASE42): ' }),
document.createTextNo.de(stats.crc42.glyph + ' | '),
new Element('strong', { text: 'ACTIVE SLOT: ' }),
document.createTextNo.de(active ? (active.Artist + ' - ' + active.Song) : 'No.NE')
);
root.adopt(headerRow, btnRow, tableWrap, glyphStrip);
}
window.addEvent('domready', renderDeck);
})();
