// Go 680-233-02, chapter 6. Keys from the UK Level 2 practice home.
const v='menu enter', v2=v+' down down enter', p=v2+' enter', sw=p+' right enter', l=v2+' right enter';
const d='menu right enter',e='menu right right enter',t='menu down enter',z=t+' enter';
export const goPaths={
 view:v, fires:v+' enter', faults:v+' right enter', alarms:v+' right right enter',
 disabled:v+' down enter', inputs:v+' down right enter', points:v+' down right enter right',
 outputs:v+' down right right enter', loads:v+' down right right enter right',
 'view-more':v2, panel:p, circuits:p+' enter', software:sw, build:sw+' enter',
 loop:sw+' right enter', cards:sw+' right right enter', peripheral:sw+' right right right enter',
 log:l, history:l+' enter', 'fire-log':l+' down enter',counter:l+' down down enter',
 warnings:v2+' right right enter', supervisory:v2+' down enter',
 disable:d,'off-inputs':d+' enter',scope:d+' enter right enter',
 'off-points':d+' enter right enter down enter','off-outputs':d+' right enter',
 'off-groups':d+' right right enter',controls:d+' down enter','user-id':d+' down right enter',
 enable:e,'on-inputs':e+' enter','on-outputs':e+' right enter','on-groups':e+' right right enter',
 test:t,zones:z, silent:z+' enter',audible:z+' down enter', range:z+' enter left enter',
 'leave-test':z+' enter enter esc', display:t+' right enter',buzzer:t+' right right enter',
 'test-output':t+' right right right enter', 'output-list':t+' right right right enter right',
 'test-confirm':t+' right right right enter right enter',
 delay:'menu down right enter',tools:'menu down right right enter',clock:'menu down right right enter right enter'
};
