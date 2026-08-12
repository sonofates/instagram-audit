import { Search } from 'lucide-react';
import type { FilterState } from '../types/domain';

interface FilterBarProps {
  filters: FilterState;
  search: string;
  disabled: boolean;
  onFiltersChange: (filters: FilterState) => void;
  onSearchChange: (search: string) => void;
}

export function FilterBar({
  filters,
  search,
  disabled,
  onFiltersChange,
  onSearchChange,
}: FilterBarProps) {
  return (
    <div className="filter-bar">
      <label className="search-control">
        <Search size={16} aria-hidden="true" />
        <span className="sr-only">Search accounts</span>
        <input
          type="search"
          value={search}
          placeholder="Search username or name"
          disabled={disabled}
          onChange={(event) => onSearchChange(event.currentTarget.value)}
        />
      </label>
      <label>
        <span>Relationship</span>
        <select
          value={filters.relationship}
          disabled={disabled}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              relationship: event.currentTarget.value as FilterState['relationship'],
            })
          }
        >
          <option value="non_followers">Not following you</option>
          <option value="followers">Following you</option>
          <option value="unknown">Unknown</option>
          <option value="all">All relationships</option>
        </select>
      </label>
      <label>
        <span>Privacy</span>
        <select
          value={filters.privacy}
          disabled={disabled}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              privacy: event.currentTarget.value as FilterState['privacy'],
            })
          }
        >
          <option value="all">All accounts</option>
          <option value="public">Public only</option>
          <option value="private">Private only</option>
        </select>
      </label>
      <label className="checkbox-control">
        <input
          type="checkbox"
          checked={filters.verifiedOnly}
          disabled={disabled}
          onChange={(event) =>
            onFiltersChange({ ...filters, verifiedOnly: event.currentTarget.checked })
          }
        />
        Verified only
      </label>
    </div>
  );
}
