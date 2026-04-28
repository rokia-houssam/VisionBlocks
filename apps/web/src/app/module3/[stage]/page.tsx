import { redirect } from "next/navigation";
import Module2StageRunner from "../../module2/(shared)/StageRunner";
import StageRunner from "../../module4/(shared)/StageRunner";

export default function Module3StagePage({ params }: { params: { stage: string } }) {
  if (params.stage === "1") {
    return (
      <Module2StageRunner
        stageId="challenge-preprocess"
        moduleContext="module3"
      />
    );
  }

  if (params.stage === "3") {
    redirect("/module2/4");
  }

  return <StageRunner stageId={params.stage} />;
}
