import StageRunner from "../(shared)/StageRunner";
import Module3Runner from "../../module4/(shared)/StageRunner";

export default function Module2StagePage({ params }: { params: { stage: string } }) {
  if (params.stage === "4") {
    return <Module3Runner stageId="3" moduleContext="module2" />;
  }

  return <StageRunner stageId={params.stage} />;
}
