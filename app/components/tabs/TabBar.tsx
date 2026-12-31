"use client";

import { memo } from "react";
import { Key } from "react-aria-components";
import { Tabs } from "@/untitledui/application/tabs/tabs";
import { TabLabel, tabs, TabType } from "@/app/components/Tabs";

/** Tab list. Memoized so it renders again only when the selected tab changes. */
const TabBar = memo(function TabBar({ selectedKey, onSelectionChange }: {
    selectedKey: Key,
    onSelectionChange: (key: Key) => void,
}) {
    return <Tabs selectedKey={selectedKey} onSelectionChange={onSelectionChange} className={"overflow-parent grow-0"}>
        <Tabs.List type="button-border" items={tabs} className={"w-full overflow-x-auto overflow-indicator"}>
            {
                (tab)=> <Tabs.Item id={tab.id} className={({ isSelected })=> isSelected ? "text-white *:data-icon:text-white bg-app-button" : ""}>
                    {
                    ({isSelected})=> 
                        <TabLabel text={(tab as unknown as TabType).text} icon={(tab as unknown as TabType).icon} isActive={isSelected} />
                    }
                </Tabs.Item>
            }
        </Tabs.List>
    </Tabs>;
});

export default TabBar;
