import {useState, useEffect} from 'react';
import '../css/SearchSelect.css';

function SearchSelect({list, onSelect}) {
  const [filteredList, setFilteredList] = useState(list);
  const [search, setSearch] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  useEffect(()=>{
    setFilteredList(list.filter((item)=>
      item.number.toString().toLowerCase().includes(
        search.toString().toLowerCase())))
  },[search])
  return (
    <div className='flex' style={{width:'100%', position:'relative'}}>
      <input type='text' className='white-box'
        onFocus={()=>setIsFocused(true)}
        onBlur={()=>setTimeout(()=>{setIsFocused(false)},200)}
        value={search} onChange={(e)=>setSearch(e.target.value)}/>
      {isFocused && (
      <div className='drop-down'>
        {filteredList.map((item)=>(
          <button key={item.id} onClick={()=>{onSelect(item), setSearch(item.number)}}>{item.number} {item.name} {item.location}</button>
        ))}
      </div>
      )}
    </div>
  )
}
export default SearchSelect;