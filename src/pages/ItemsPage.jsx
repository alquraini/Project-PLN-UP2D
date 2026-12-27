// HALAMAN 2

import { useNavigate } from 'react-router-dom';
import Banner from '../components/Banner.jsx';
import ItemsSection from '../components/ItemsSection.jsx';
import StepActions from '../components/StepActions.jsx';
import TotalSummary from '../components/TotalSummary.jsx';
import { useContract } from '../context/ContractFormContext.jsx';

export default function ItemsPage() {
  const c = useContract();
  const navigate = useNavigate();

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={c.nextFromItems}>
      {c.banner && <Banner type={c.banner.type} text={c.banner.text} onClose={c.closeBanner} />}

      {c.activeGroups.map((group) => (
        <ItemsSection
          key={group}
          group={group}
          items={c.items[group]}
          subtotal={c.subtotals[group]}
          count={c.itemCounts[group]}
          sectionError={c.errors.sections[group]}
          rowErrors={c.errors.rows}
          onAdd={() => c.addItem(group)}
          onChange={(id, key, value) => c.updateItem(group, id, key, value)}
          onRemove={(id) => c.removeItem(group, id)}
        />
      ))}

      <TotalSummary total={c.grandTotal} />
      <StepActions onBack={() => navigate('/')} nextLabel="Lanjut ke Upload Dokumen" />
    </form>
  );
}