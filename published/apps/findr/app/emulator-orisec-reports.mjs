// INS008 (2018) pp64–67, 73–74; INS023 (2017) pp35,37.
// Read-only snapshots from an invented practice site, not factory values.
// Each short row fits the existing LCD. It is not an exact firmware layout.
const reports = {
  inactive: [
    ['Over 15 minutes','2 demo zones'],
    ['Zone 02','Demo hall PIR'],
    ['Zone 03','Demo store PIR'],
    ['Over 1 day','1 demo zone: 03'],
  ],
  devices: [
    ['Control panel','13.7 V demo supply'],
    ['Panel temperature','26 °C'],
    ['Remote keypad 1','13.2 V demo input'],
    ['Keypad poll errors','2'],
    ['Keypad CRC errors','0'],
    ['Keypad cable delay','Demo: 1 unit'],
    ['Remote expander 1','12.9 V demo input'],
    ['Expander poll errors','0'],
    ['Expander CRC errors','1'],
    ['Expander temperature','24 °C'],
    ['External sounder 1','Demo idle status'],
    ['Sounder poll errors','0'],
  ],
  wireless: [
    ['Zone 03','Demo wireless PIR'],
    ['Battery voltage','2.9 V'],
    ['Temperature','21 °C'],
    ['Signal strength','Demo: good'],
    ['Time since last poll','48 s'],
    ['Device state','Inactive'],
  ],
  modules: [
    ['GSM module','Not fitted'],
    ['Wi-Fi module','Fitted · demo only'],
    ['Wi-Fi signal','Demo: good'],
    ['Ethernet module','Not fitted'],
    ['PSTN module','Not fitted'],
  ],
  about: [
    ['Keypad model','MK-700 style demo'],
    ['Keypad software','Demo build'],
    ['Panel model','CP-50 practice'],
    ['Panel software','Demo build'],
    ['Connected keypads','2'],
    ['Zone expanders','1'],
    ['Zones in use','3 demo zones'],
    ['PSTN module','Not fitted'],
  ],
};
export const ORISEC_REPORT_BINDINGS = Object.freeze({
  'tests-view-inactive-zones':'inactive',
  'user-tests-view-inactive-zones':'inactive',
  'tests-view-system-devices':'devices',
  'tests-wireless-status':'wireless',
  'tests-view-module-status':'modules',
  'user-tests-view-module-status':'modules',
  'about':'about',
});
export function addOrisecReports(put) {
  for (const [id, group] of Object.entries(ORISEC_REPORT_BINDINGS)){
    put(id,{
      mode:'status',
      statusRows:reports[group].map(([label,value])=>({label,value})),
      evidenceNote:'Read-only demo. Use Up / Down to browse sample fields in a simplified layout. Nothing is connected or changed.',
    });
  }
}
