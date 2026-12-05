import asyncio, json, os, sys, edge_tts, subprocess
L=json.load(open(sys.argv[1])); OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
P=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
V={'m':('ja-JP-KeitaNeural','+0%','+0Hz'),'f':('ja-JP-NanamiNeural','+0%','+0Hz'),'n':('ja-JP-NanamiNeural','-5%','-6Hz'),'w':('ja-JP-NanamiNeural','+0%','+0Hz')}
sem=asyncio.Semaphore(int(os.environ.get('CONC','6'))); done=0; fail=[]
async def one(g,t,h,clean):
    global done
    dst=f"{OUT}/{h}.mp3"
    if os.path.exists(dst) and os.path.getsize(dst)>0: done+=1; return
    async with sem:
        for a in range(4):
            try:
                tmp=f"{OUT}/.{h}.raw.mp3"; v,r,p=V[g]
                await edge_tts.Communicate(clean,v,rate=r,pitch=p,proxy=P).save(tmp)
                if os.path.getsize(tmp)==0: raise Exception('empty')
                af=['-af','silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.08'] if g=='w' else []
                subprocess.run(['ffmpeg','-loglevel','error','-y','-i',tmp,*af,'-ac','1','-b:a','32k',dst],check=True); os.remove(tmp)
                break
            except Exception as e:
                if a==3: fail.append((h,str(e)[:80]))
                await asyncio.sleep(2+a*3)
        done+=1
        if done%100==0: print(done,len(L),flush=True)
async def main(): await asyncio.gather(*[one(*x) for x in L])
asyncio.run(main()); print('done',done,'fail',len(fail),fail[:5],flush=True)
