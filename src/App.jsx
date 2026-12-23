import Banner from './components/Banner.jsx';
import ContractInfoSection from './components/ContractInfoSection.jsx';
import ItemsPlaceholder from './components/ItemsPlaceholder.jsx';
import ItemsSection from './components/ItemsSection.jsx';
import PageHeader from './components/PageHeader.jsx';
import PartiesSection from './components/PartiesSection.jsx';
import TotalSummary from './components/TotalSummary.jsx';
import { useContractForm } from './hooks/useContractForm.js';

export default function App() {
  const c = useContractForm();

  return (
    <div className="flex min-h-screen flex-col">
      <PageHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <form className="flex flex-col gap-6" noValidate onSubmit={c.submit}>
          {c.banner && <Banner type={c.banner.type} text={c.banner.text} onClose={c.closeBanner} />}

          <ContractInfoSection form={c.form} errors={c.errors} setField={c.setField} />
          <PartiesSection form={c.form} errors={c.errors} setField={c.setField} />

          {c.activeGroups.length === 0 && <ItemsPlaceholder />}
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

          <TotalSummary total={c.grandTotal} onReset={c.reset} />
        </form>
      </main>
    </div>
  );
}
