  <script type="text/javascript">
  //<![CDATA[
(function() {
  'use traditional';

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
    { no: '01', artist: 'Jadakiss', feat: 'Styles P', song: 'J-A-D-A (20s Sealed Deck Anchor)', mins: '4:30', bpm: '86', dir: '<- PAST' },
    { no: '02', artist: 'Dr. Dre', feat: '', song: "Keep Their Heads Ringin'", mins: '4:30', bpm: '88', dir: '<- PAST' },
    { no: '03', artist: 'Brian McKnight', feat: '', song: 'Used to Be My Girl', mins: '4:30', bpm: '74', dir: '<- PAST' },
    { no: '04', artist: 'DMX', feat: '', song: "Ruff Ryders' Anthem", mins: '4:30', bpm: '91', dir: '<- PAST' },
    { no: '05', artist: 'Eminem', feat: 'Dr. Dre', song: 'Guilty Conscience', mins: '4:30', bpm: '93', dir: '<- PAST' },
    { no: '06', artist: 'P. Diddy', feat: 'Notorious B.I.G. & Busta Rhymes', song: 'Victory', mins: '4:30', bpm: '84', dir: '<- PAST' },
    { no: '07', artist: 'Nelly', feat: 'City Spud', song: 'Ride wit Me', mins: '4:30', bpm: '102', dir: '<- PAST' },
    { no: '08', artist: 'Nelly', feat: '', song: 'Hot in Herre', mins: '4:30', bpm: '107', dir: '<-> PRESENT' },
    { no: '09', artist: 'Ja Rule', feat: 'Ashanti', song: 'Always on Time', mins: '4:30', bpm: '97', dir: '<-> PRESENT' },
    { no: '10', artist: 'P. Diddy', feat: 'Ginuwine, Loon & Mario Winans', song: 'I Need a Girl (Part Two)', mins: '4:30', bpm: '98', dir: '<-> PRESENT' },
    { no: '11', artist: 'Xzibit', feat: 'Nate Dogg', song: 'Multiply', mins: '4:30', bpm: '92', dir: '<-> PRESENT' },
    { no: '12', artist: 'Sean Paul', feat: '', song: 'Get Busy', mins: '4:30', bpm: '100', dir: '<-> PRESENT' },
    { no: '13', artist: 'DMX', feat: '', song: 'Where the Hood At?', mins: '4:30', bpm: '95', dir: '<-> PRESENT' },
    { no: '14', artist: 'Jadakiss', feat: 'Anthony Hamilton', song: 'Why?', mins: '4:30', bpm: '85', dir: '<-> PRESENT' },
    { no: '15', artist: 'Dr. Dre', feat: 'Eminem & Skylar Grey', song: 'I Need a Doctor', mins: '4:30', bpm: '78', dir: 'FUTURE ->' },
    { no: '16', artist: 'Sean Paul', feat: 'Dua Lipa', song: 'No Lie', mins: '4:30', bpm: '102', dir: 'FUTURE ->' },
    { no: '17', artist: 'Eminem', feat: 'Juice WRLD', song: 'Godzilla', mins: '4:30', bpm: '166', dir: 'FUTURE ->' },
    { no: '18', artist: 'DMX', feat: 'Jay-Z & Nas', song: 'Bath Salts', mins: '4:30', bpm: '84', dir: 'FUTURE ->' },
    { no: '19', artist: 'Dr. Dre', feat: 'Eminem', song: 'Gospel', mins: '4:30', bpm: '86', dir: 'FUTURE ->' },
    { no: '20', artist: 'Eminem', feat: '', song: 'Houdini', mins: '4:30', bpm: '127', dir: 'FUTURE ->' },
    { no: '21', artist: 'Ja Rule', feat: '', song: 'New York', mins: '4:30', bpm: '92', dir: 'FUTURE ->' },
    { no: '22', artist: 'Dr. Dre', feat: 'Snoop Dogg', song: 'Still D.R.E. (99m Exit Lock)', mins: '4:30', bpm: '93', dir: 'EXIT <>' }
  ];

  function bounceBird() {
    var bird = $('perched-bird');
    var wave = $('sound-wave');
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

  var app = Vue.createApp({
    template:
      '<div>' +
        '<div class="row align-items-center mb-2">' +
          '<div class="col-md-7">' +
            '<strong style="color: #00E5FF;">DISC_MASTER_99M // RING SLOT {{ String(ringHead + 1).padStart(2, "0") }}/22</strong>' +
          '</div>' +
          '<div class="col-md-5 text-md-end">' +
            '<span :style="{ color: isOverCap ? \'#F03C02\' : \'#00E5FF\' }">' +
              '[{{ totalMins }} / 99:00 | {{ totalSectors.toLocaleString() }} / 445,500 SECTORS]' +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="row mb-2">' +
          '<div class="col-12">' +
            '<el-button size="small" @click="stepRing">Step Ring (+1)</el-button> ' +
            '<el-button size="small" @click="resetPreset">Reset 22-Track Master</el-button> ' +
            '<el-button size="small" @click="exportJson">Export CP437 JSON</el-button> ' +
            '<el-button size="small" @click="exportMircScript">Export mIRC (.mrc) Loader</el-button>' +
          '</div>' +
        '</div>' +
        '<div class="row">' +
          '<div class="col-12">' +
            '<el-table :data="tracks" border size="small" max-height="420" :row-class-name="rowHighlight">' +
              '<el-table-column prop="no" label="No." width="48"></el-table-column>' +
              '<el-table-column prop="artist" label="Artist" width="135"></el-table-column>' +
              '<el-table-column prop="feat" label="feat." width="155"></el-table-column>' +
              '<el-table-column prop="song" label="Song Name"></el-table-column>' +
              '<el-table-column prop="mins" label="Mins" width="65"></el-table-column>' +
              '<el-table-column prop="bpm" label="BPM" width="60"></el-table-column>' +
              '<el-table-column prop="dir" label="Direction" width="110"></el-table-column>' +
            '</el-table>' +
          '</div>' +
        '</div>' +
        '<div class="glyph-strip">' +
          '<strong>CRC42 (HEX):</strong> {{ crc42Info.hex }} | ' +
          '<strong>CRC42 (BASE42):</strong> {{ crc42Info.glyph }} | ' +
          '<strong>ACTIVE SLOT:</strong> {{ tracks[ringHead] ? (tracks[ringHead].artist + " - " + tracks[ringHead].song) : "NONE" }}' +
        '</div>' +
      '</div>',
    data: function() {
      return {
        ringHead: 0,
        tracks: JSON.parse(JSON.stringify(PRESET_22))
      };
    },
    computed: {
      totalSeconds: function() {
        var sum = 0;
        this.tracks.forEach(function(t) {
          var p = String(t.mins || '0:00').split(':');
          sum += (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
        });
        return sum;
      },
      totalMins: function() {
        var m = Math.floor(this.totalSeconds / 60);
        var s = this.totalSeconds % 60;
        return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      },
      totalSectors: function() { return this.totalSeconds * 75; },
      isOverCap: function() { return this.totalSeconds > 5940; },
      crc42Info: function() {
        var raw = this.tracks.map(function(t) {
          return [t.no, t.artist, t.feat, t.song, t.mins, t.bpm, t.dir].join('|');
        }).join('\n');
        return computeCrc42(raw);
      }
    },
    methods: {
      rowHighlight: function(scope) {
        return scope.rowIndex === this.ringHead ? 'active-ring-row' : '';
      },
      stepRing: function() {
        if (this.tracks.length > 0) {
          this.ringHead = (this.ringHead + 1) % this.tracks.length;
        }
        bounceBird();
      },
      resetPreset: function() {
        this.tracks = JSON.parse(JSON.stringify(PRESET_22));
        this.ringHead = 0;
        bounceBird();
      },
      exportJson: function() {
        var out = {
          disc: 'DISC_MASTER_99M',
          crc42_hex: this.crc42Info.hex,
          crc42_glyph: this.crc42Info.glyph,
          sectors: this.totalSectors,
          tracks: this.tracks
        };
        downloadBlob(JSON.stringify(out, null, 2), 'disc_master_' + this.crc42Info.glyph + '.json', 'application/json');
      },
      exportMircScript: function() {
        var lines = [
          '; Auto-generated mIRC Hash Table Loader [CRC42: ' + this.crc42Info.glyph + ']',
          'alias load_disc_master {',
          '  if ($hget(disc99)) hfree disc99',
          '  hmake disc99 30',
          '  hadd disc99 crc42 ' + this.crc42Info.glyph,
          '  hadd disc99 sectors ' + this.totalSectors
        ];
        this.tracks.forEach(function(t) {
          var lineStr = [t.no, t.artist, t.feat, t.song, t.mins, t.bpm, t.dir].join('|');
          lines.push('  hadd disc99 track_' + t.no + ' ' + lineStr);
        });
        lines.push('  echo -a [DISC_MASTER_99M] Loaded 22 tracks (' + this.totalSectors + ' sectors) CRC42=' + this.crc42Info.glyph);
        lines.push('}');
        downloadBlob(lines.join('\r\n'), 'load_disc99.mrc', 'text/plain');
      }
    }
  });

  app.use(ElementPlus);
  app.mount('#vue-deck-root');
})();
//]]>
</script>
