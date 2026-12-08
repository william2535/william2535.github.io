import * as deviceDB from './db.mjs';
import {createProgress,validateProgress,pauseRestoredClocks} from './training-engine.mjs';

export const TRAINING_STORAGE_KEY='findr-training:v1';
const clone=value=>JSON.parse(JSON.stringify(value));
const storageError=(message,cause,code='TRAINING_STORAGE_ERROR')=>Object.assign(new Error(message,{cause}),{code});

/** All reads/writes stay under a new key; quiz scores and standalone emulator settings are untouched. */
export function createTrainingStore({db=deviceDB}={}) {
  let loaded=false,blocked=false,queue=Promise.resolve();
  return {
    async load(){
      let raw;
      try{raw=await db.setting(TRAINING_STORAGE_KEY);}catch(cause){throw storageError('Training progress could not be opened. Your existing quizzes are unchanged. Retry when device storage is available.',cause);}
      if(raw===undefined||raw===null){loaded=true;blocked=false;return createProgress();}
      try{validateProgress(raw);}catch(cause){blocked=true;loaded=true;throw storageError('Saved training progress could not be read and has been kept unchanged. Export or recover it before starting over.',cause,'TRAINING_PROGRESS_UNREADABLE');}
      loaded=true;blocked=false;return pauseRestoredClocks(raw);
    },
    save(progress){
      let snapshot;
      try{validateProgress(progress);snapshot=clone(progress);}catch(cause){return Promise.reject(storageError('Training progress could not be saved in a readable format.',cause,'TRAINING_PROGRESS_INVALID'));}
      const work=async()=>{
        if(!loaded)throw storageError('Open saved training progress before saving a lesson.',null,'TRAINING_NOT_LOADED');
        if(blocked)throw storageError('The existing unreadable training record is preserved. It has not been replaced.',null,'TRAINING_PROGRESS_UNREADABLE');
        try{await db.setSetting(TRAINING_STORAGE_KEY,snapshot);}catch(cause){throw storageError(cause?.name==='QuotaExceededError'?'Device storage is full. This lesson remains open, but your latest training progress has not been saved. Free space and retry.':'Your latest training progress has not been saved. Keep this lesson open and retry when device storage is available.',cause);}
        return clone(snapshot);
      };
      const result=queue.then(work,work);queue=result.catch(()=>{});return result;
    },
    async exportSaved(){
      // Recovery never clears or rewrites an unknown/newer schema.
      try{return await db.setting(TRAINING_STORAGE_KEY);}catch(cause){throw storageError('The saved training record could not be exported.',cause);}
    },
  };
}
