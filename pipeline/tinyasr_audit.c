/* Optional native TinyASR audit. stdin: mono float32 16 kHz PCM; stdout: JSON word arrays. */
#include "tinyasr.h"
#include <stdio.h>
#include <stdlib.h>

static void drain(tinyasr_file *file) {
    const char *json;
    while ((json=tinyasr_file_next(file)) != NULL) puts(json);
}

int main(int argc, char **argv) {
    if (argc != 3) { fprintf(stderr,"usage: tinyasr-audit hindi.tzf silero_vad.onnx\n"); return 2; }
    char err[512]={0};
    tinyasr_models *model=tinyasr_load_file(argv[1],argv[2],err,sizeof err);
    if (!model) { fprintf(stderr,"TinyASR load: %s\n",err); return 1; }
    tinyasr_set_threads(model,2);
    tinyasr_file *file=tinyasr_file_new(model,"hi",4,err,sizeof err);
    if (!file) { fprintf(stderr,"TinyASR session: %s\n",err); tinyasr_free(model); return 1; }
    float pcm[16000]; size_t n;
    while ((n=fread(pcm,sizeof(float),16000,stdin))>0) { tinyasr_file_push(file,pcm,n); drain(file); }
    tinyasr_file_finish(file); drain(file);
    int failed=ferror(stdin)||ferror(stdout);
    tinyasr_file_free(file); tinyasr_free(model);
    return failed ? 1 : 0;
}
