import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'antd';
import styles from './index.module.css';
import type { LoginProps } from './types';

import VisualDiagram, { VisualToolbarConfig } from '@horsecoder/visual-core';


import {
  VisualCanvasConfig,
  VisualElementConfig,
  VisualLinkConfig,
} from '@horsecoder/visual-core';
import StandardModelEntityWrapper from '@/components/StandardModelEntity/wrapper';
import StandardModelLinkWrapper from '@/components/StandardModelLink/wrapper';
import { getView, refreshCanvasLocked, refreshElementLocked, setView } from './handler/handler/diagramHandler';

import { first_test } from './test/first_test';
import { user_favorites_test } from './test/user_favorites_test';
import { flowRun } from '@/src/flows/com.horsecoder.common.whuTalent.flowTesting.core/Run';
import { MEMORY_DEMOS, makeView, makeStructure } from './test/memory_demos';


/**
 * 组件布局: 登录
 */
const LoginPage: React.FC<LoginProps> = () => {



  // 内部数据: diagramRefInner(diagramRef)
  const diagramRef = useRef<any>(null);
  // 运行结果（10 道演示题的答案行）
  const [runRows, setRunRows] = useState<any[]>([]);
  const [runError, setRunError] = useState<string>('');
  const [running, setRunning] = useState<boolean>(false);
  // 运行结果窗口：可拖动 + 可缩放（位置与尺寸）
  const [panelPos, setPanelPos] = useState<{ x: number; y: number }>({ x: 20, y: 70 });
  const [panelSize, setPanelSize] = useState<{ width: number; height: number }>({ width: 460, height: 520 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeRef = useRef<{ startX: number; startY: number; origW: number; origH: number } | null>(null);
  // 内部数据: 工具栏配置(toolbarConfig)
  const toolbarConfig: VisualToolbarConfig = useMemo(() => [], []);

  useEffect(() => {
    if (diagramRef.current) {
      refreshCanvasLocked(diagramRef, false);
      setView(diagramRef, makeView(MEMORY_DEMOS[0]));
    };
  }, [])




  const elementConfig: VisualElementConfig = useMemo(
    () => ({
      components: {
        model: {
          component: StandardModelEntityWrapper,
          minSize: {
            width: 100,
            height: 55,
          },
        },
      },
    }),
    [],
  );

  const linkConfig: VisualLinkConfig = useMemo(
    () => ({
      components: {
        relation: {
          component: StandardModelLinkWrapper,
          hasArrow: true,
          showName: true,
        },
      },
    }),
    [],
  );

    const canvasConfig: VisualCanvasConfig = useMemo(
    () => ({
      toolbarConfig,
      elementConfig,
      linkConfig,
      globalConfig: {
        gridSize: 25,
      },
    }),
    [toolbarConfig, elementConfig, linkConfig],
  );

  // 结果窗口：标题栏拖拽移动
  const onPanelDragStart = (e: React.MouseEvent) => {
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: panelPos.x, origY: panelPos.y };
    const move = (ev: MouseEvent) => {
      if (!dragRef.current) return;
      setPanelPos({
        x: dragRef.current.origX + (ev.clientX - dragRef.current.startX),
        y: dragRef.current.origY + (ev.clientY - dragRef.current.startY),
      });
    };
    const up = () => {
      dragRef.current = null;
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  // 结果窗口：右下角缩放（内容区 flex 自适应跟随）
  const onPanelResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    resizeRef.current = { startX: e.clientX, startY: e.clientY, origW: panelSize.width, origH: panelSize.height };
    const move = (ev: MouseEvent) => {
      if (!resizeRef.current) return;
      setPanelSize({
        width: Math.max(300, resizeRef.current.origW + (ev.clientX - resizeRef.current.startX)),
        height: Math.max(240, resizeRef.current.origH + (ev.clientY - resizeRef.current.startY)),
      });
    };
    const up = () => {
      resizeRef.current = null;
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };


  return (
    <>
      <div
        className={styles.div}
      >
        <Button
          className={styles.divButton0}
          type="primary"
          loading={running}
          onClick={async ()=>{
            setRunning(true);
            setRunError('');
            setRunRows([]);
            const results: any[] = [];
            for (let i = 0; i < MEMORY_DEMOS.length; i++) {
              const c = MEMORY_DEMOS[i];
              setView(diagramRef, makeView(c));
              try {
                const r = await flowRun({ structure: makeStructure(c) });
                const value: any = (r as any)?.data?.value;
                const raw: string = value?.result ?? '';
                let answer: string = raw;
                try {
                  const parsed = JSON.parse(raw);
                  answer = parsed?.answer ?? raw;
                } catch {
                  // raw 不是 JSON，直接展示
                }
                results.push({
                  qid: c.qid,
                  skeleton: c.skeletonName,
                  title: c.title,
                  gold: c.gold,
                  question: c.question,
                  answer,
                });
              } catch (e: any) {
                results.push({
                  qid: c.qid,
                  skeleton: c.skeletonName,
                  title: c.title,
                  gold: c.gold,
                  question: c.question,
                  answer: '运行失败: ' + (e?.message ?? String(e)),
                });
              }
              setRunRows([...results]);
            }
            setRunning(false);
          }}
        >
          {running ? `运行中 (${runRows.length}/${MEMORY_DEMOS.length})` : `运行 10 套`}
        </Button>
      </div>
      {runError && (
        <div style={{position:'absolute', top:70, left:20, right:20, maxHeight:'80%', overflow:'auto', background:'#fff', border:'1px solid #f5222d', borderRadius:8, padding:12, zIndex:10}}>
          <div style={{color:'#f5222d', fontWeight:600, marginBottom:8}}>运行失败</div>
          <pre style={{whiteSpace:'pre-wrap', wordBreak:'break-all', margin:0}}>{runError}</pre>
        </div>
      )}
      {runRows.length > 0 && (
        <div style={{position:'absolute', left:panelPos.x, top:panelPos.y, width:panelSize.width, height:panelSize.height, display:'flex', flexDirection:'column', background:'#fff', border:'1px solid #5cdbd3', borderRadius:8, zIndex:10, boxShadow:'0 4px 16px rgba(0,0,0,0.12)', overflow:'hidden'}}>
          <div style={{flexShrink:0, fontWeight:600, padding:'10px 14px', color:'#13c2c2', cursor:'move', userSelect:'none', background:'#f0fffe', borderBottom:'1px solid #e6fffb'}} onMouseDown={onPanelDragStart}>
            运行结果 · {runRows.length}/{MEMORY_DEMOS.length} 道演示题
            <span style={{float:'right', color:'#999', fontWeight:400, fontSize:12}}>拖动标题栏移动 · 拖动右下角缩放</span>
          </div>
          <div style={{flex:1, minHeight:0, overflow:'auto', padding:12}}>
            {runRows.map((row, i) => (
              <div key={i} style={{borderTop:'1px solid #eee', padding:'8px 0'}}>
                <div style={{fontWeight:600}}>{i + 1}. {row.title} <span style={{color:'#999', fontWeight:400, fontSize:12}}>({row.qid})</span></div>
                <div style={{color:'#8c8c8c', fontSize:12, margin:'2px 0'}}>{row.skeleton}</div>
                <div style={{color:'#666', fontSize:12, margin:'2px 0'}}>{String(row.question ?? '').split('\n').pop()}</div>
                <div style={{color:'#fa8c16', wordBreak:'break-word'}}>标准答案: {row.gold}</div>
                <div style={{color:'#1890ff', wordBreak:'break-word', whiteSpace:'pre-wrap'}}>运行答: {row.answer ?? '(未作答)'}</div>
              </div>
            ))}
          </div>
          <div style={{position:'absolute', right:0, bottom:0, width:20, height:20, cursor:'nwse-resize', zIndex:2}} onMouseDown={onPanelResizeStart}>
            <div style={{position:'absolute', right:4, bottom:4, width:0, height:0, borderStyle:'solid', borderWidth:'0 0 12px 12px', borderColor:'transparent transparent #5cdbd3 transparent'}} />
          </div>
        </div>
      )}
      <VisualDiagram
        // className={styles.divDiv0}
        ref={diagramRef}
        // {...props.actions.eventsDiv}
        canvasConfig={canvasConfig}
      />
    </>
  );
};

export default LoginPage;
