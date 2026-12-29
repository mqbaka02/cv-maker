import { Key } from "react-aria-components";
import "@/app/styles.css";

export default function TabSwitcher({tabContents, activeKey}: {tabContents: {key: Key, element: React.ReactNode}[], activeKey: Key}) {
    const activeTab= tabContents.find(t=> t.key=== activeKey);
    if (!activeTab)
        return null;
    return <div className="w-full tab-fade-in" key={activeTab.key}>
        {activeTab.element}
    </div>;
};
