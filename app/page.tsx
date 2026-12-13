import BackToCrivo from "./crivo/BackToCrivo";
import DemoBar from "./crivo/DemoBar";
import OficinaDemo from "./oficina/OficinaDemo";

export default function Page() {
  return (
    <>
      <BackToCrivo />
      <DemoBar phoneOnly background="#0b0c0e" color="#f1f2f4" />
      <OficinaDemo />
    </>
  );
}
