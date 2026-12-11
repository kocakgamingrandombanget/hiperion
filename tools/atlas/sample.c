#include "generator.h"
#include "util.h"
#include <stdio.h>
int main(void) {
    Generator g;
    setupGenerator(&g, MC_26_4, 0);
    applySeed(&g, DIM_OVERWORLD, UINT64_C(2394852046));
    Range r = {.scale=4,.x=-1024,.z=-1024,.sx=2048,.sz=2048,.y=16,.sy=1};
    int *ids=allocCache(&g,r);
    if (!ids || genBiomes(&g,ids,r)) return 1;
    unsigned char colors[256][3];
    int seen[256]={0};
    initBiomeColors(colors);
    FILE *f=fopen("ids.bin","wb");
    if (!f) return 2;
    for(int i=0;i<r.sx*r.sz;i++){
        int id=ids[i];
        if(id<0 || id>255) return 3;
        seen[id]=1;
        fputc(id,f);
    }
    fclose(f);
    for(int i=0;i<256;i++) if(seen[i]) printf("%d %s %02x%02x%02x\n",i,biome2str(MC_26_4,i),colors[i][0],colors[i][1],colors[i][2]);
    free(ids);
    return 0;
}
