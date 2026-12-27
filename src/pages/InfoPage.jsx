// HALAMAN 1

import Banner from '../components/Banner.jsx';
import ContractInfoSection from '../components/ContractInfoSection.jsx';
import PartiesSection from '../components/PartiesSection.jsx';
import StepActions from '../components/StepActions.jsx';
import { useContract } from '../context/ContractFormContext.jsx';

export default function InfoPage() {
  const c = useContract();

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={c.nextFromInfo}>
      {c.banner && <Banner type={c.banner.type} text={c.banner.text} onClose={c.closeBanner} />}
      <ContractInfoSection form={c.form} errors={c.errors} setField={c.setField} />
      <PartiesSection form={c.form} errors={c.errors} setField={c.setField} />
      <StepActions onReset={c.reset} nextLabel="Lanjut ke Rincian Item" />
    </form>
  );
}